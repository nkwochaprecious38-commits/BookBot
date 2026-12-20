import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac, randomBytes } from 'node:crypto';
import { loanSchedule, straightLine } from '../src/lib/amortization';
import { reconcile, parseStatementCsv, cents } from '../src/lib/recon';
import { detectAnomalies } from '../src/lib/anomaly';
import { ruleCategorize } from '../src/lib/rules';
import { encrypt, decrypt } from '../src/lib/vault';
import { verifyStripeSignature } from '../src/lib/stripe';
import { planByAmount } from '../src/lib/plans';

test('loan schedule: principal sums exactly, balance ends at zero', () => {
  for (const [p, r, n] of [[25000, 6.5, 36], [10000.01, 0, 7], [999999.99, 11.25, 120], [1, 5, 3]] as const) {
    const s = loanSchedule(p, r, n, '2027-01-31', 'Loan', 'Cash', 'Interest');
    const princ = s.lines.filter((l) => l.memo.startsWith('Principal')).reduce((a, l) => a + cents(l.amount), 0);
    assert.equal(princ, cents(p), `principal for ${p}/${r}/${n}`);
    assert.equal(s.endingBalance, 0);
    assert.equal(s.lines.length, n * 2);
  }
  const s = loanSchedule(25000, 6.5, 36, '2027-01-01', 'L', 'C', 'I');
  const r = 0.065 / 12; const expected = (25000 * r) / (1 - Math.pow(1 + r, -36)); // independent annuity formula
  assert.ok(Math.abs(s.payment - expected) < 0.01, `payment ${s.payment} vs ${expected}`);
  assert.equal(s.payment, 766.23);
});
test('straight-line: total ties exactly with odd cents', () => {
  const s = straightLine(100, 3, '2027-01-01', 'Exp', 'Prepaid', 'x');
  assert.deepEqual(s.lines.map((l) => l.amount), [33.33, 33.33, 33.34]);
  assert.equal(s.lines.reduce((a, l) => a + cents(l.amount), 0), 10000);
});
test('reconcile: exact matches, variance in cents, no double use', () => {
  const stmt = [{ date: '2026-11-03', description: 'a', amount: -54.99 }, { date: '2026-11-05', description: 'b', amount: 100.1 }, { date: '2026-11-06', description: 'fee', amount: -25 }, { date: '2026-11-09', description: 'dup', amount: -54.99 }];
  const led = [{ id: '1', date: '2026-11-04', description: 'a', amount: -54.99 }, { id: '2', date: '2026-11-05', description: 'b', amount: 100.1 }, { id: '3', date: '2026-12-30', description: 'far', amount: -25 }];
  const r = reconcile(stmt, led);
  assert.equal(r.matched.length, 2);
  assert.equal(r.unmatchedStmt.length, 2);       // fee (ledger too far away) + second -54.99 (ledger entry already used)
  assert.equal(r.unmatchedLedger.length, 1);
  assert.equal(r.variance, cents(stmt.reduce((a, s) => a + s.amount, 0)) / 100 - cents(led.reduce((a, l) => a + l.amount, 0)) / 100);
  assert.equal(0.1 + 0.2 === 0.3, false); // sanity: floats are lossy, we use cents
  assert.equal(reconcile([{ date: '2026-01-01', description: '', amount: 0.3 }], [{ id: 'x', date: '2026-01-01', description: '', amount: 0.1 + 0.2 }]).matched.length, 1);
});
test('csv parser: header, quotes, parentheses negatives, $ and commas', () => {
  const rows = parseStatementCsv('date,description,amount\n2026-11-03,"ACME, INC",$1,234.50\n2026-11-04,REFUND,(12.00)\nbad,row,x\n2026-11-05,SIMPLE,-5');
  // the thousands-comma row splits into extra columns; the last column is the amount
  assert.equal(rows.length, 3);
  assert.equal(rows[1].amount, -12);
  assert.equal(rows[2].amount, -5);
});
test('anomalies: duplicates, outliers, sign mismatch', () => {
  const base = Array.from({ length: 8 }, (_, i) => ({ id: `n${i}`, txn_date: `2026-10-${String(i + 1).padStart(2, '0')}`, description: `OFFICE SUPPLY ${i}`, amount: -50 - i, category: 'Office Supplies' }));
  const t = [...base, { id: 'big', txn_date: '2026-10-20', description: 'OFFICE SUPPLY X', amount: -5000, category: 'Office Supplies' }, { id: 'd1', txn_date: '2026-10-10', description: 'VENDOR 111', amount: -120, category: 'Rent & Utilities' }, { id: 'd2', txn_date: '2026-10-11', description: 'VENDOR 222', amount: -120, category: 'Rent & Utilities' }, { id: 'sm', txn_date: '2026-10-12', description: 'STRIPE', amount: -40, category: 'Revenue' }];
  const kinds = detectAnomalies(t).map((f) => `${f.transaction_id}:${f.kind}`);
  assert.ok(kinds.includes('big:amount_outlier'));
  assert.ok(kinds.includes('d2:possible_duplicate'));
  assert.ok(kinds.includes('sm:sign_mismatch'));
  assert.ok(!kinds.some((k) => k.startsWith('n3:')));
});
test('rules: confident categories, sign sanity, unknown', () => {
  assert.equal(ruleCategorize('ADOBE *CREATIVE CLOUD', -54.99).category, 'Software & Subscriptions');
  assert.ok(ruleCategorize('ADOBE *CREATIVE CLOUD', -54.99).confidence >= 0.9);
  assert.ok(ruleCategorize('ADOBE *CREATIVE CLOUD', 54.99).confidence < 0.9, 'deposit with expense keyword must not auto-post');
  assert.equal(ruleCategorize('QWERTY 123', -1).confidence, 0);
});
test('vault: roundtrip, random IV, tamper detection', () => {
  process.env.VAULT_ENCRYPTION_KEY = randomBytes(32).toString('base64');
  const a = encrypt('p@ss w0rd ✓'); const b = encrypt('p@ss w0rd ✓');
  assert.notEqual(a, b); assert.equal(decrypt(a), 'p@ss w0rd ✓'); assert.ok(!a.includes('p@ss'));
  const [iv, tag, ct] = a.split('.'); const flipped = Buffer.from(ct, 'base64'); flipped[0] ^= 1;
  assert.throws(() => decrypt([iv, tag, flipped.toString('base64')].join('.')));
  process.env.VAULT_ENCRYPTION_KEY = 'c2hvcnQ='; assert.throws(() => encrypt('x'));
});
test('stripe signature: valid, wrong secret, tampered body, stale timestamp', () => {
  const body = '{"type":"checkout.session.completed"}'; const t = Math.floor(Date.now() / 1000); const sec = 'whsec_test';
  const sig = (ts: number, s = sec, b = body) => `t=${ts},v1=${createHmac('sha256', s).update(`${ts}.${b}`).digest('hex')}`;
  assert.equal(verifyStripeSignature(body, sig(t), sec), true);
  assert.equal(verifyStripeSignature(body, sig(t, 'other'), sec), false);
  assert.equal(verifyStripeSignature(body + ' ', sig(t), sec), false);
  assert.equal(verifyStripeSignature(body, sig(t - 4000), sec), false);
  assert.equal(verifyStripeSignature(body, null, sec), false);
});
test('plans: webhook amounts map to the three plans', () => {
  assert.equal(planByAmount(4700)?.id, 'starter'); assert.equal(planByAmount(5700)?.id, 'growth'); assert.equal(planByAmount(9700)?.id, 'scale'); assert.equal(planByAmount(100), null);
});
