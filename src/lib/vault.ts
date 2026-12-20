import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
// AES-256-GCM. Output: base64(iv).base64(tag).base64(ciphertext). Server-side only.
function key() {
  const k = process.env.VAULT_ENCRYPTION_KEY;
  if (!k) throw new Error('VAULT_ENCRYPTION_KEY is not configured');
  const buf = Buffer.from(k, 'base64');
  if (buf.length !== 32) throw new Error('VAULT_ENCRYPTION_KEY must be 32 bytes (base64). Generate: openssl rand -base64 32');
  return buf;
}
export function encrypt(plain: string) {
  const iv = randomBytes(12);
  const c = createCipheriv('aes-256-gcm', key(), iv);
  const ct = Buffer.concat([c.update(plain, 'utf8'), c.final()]);
  return [iv, c.getAuthTag(), ct].map((b) => b.toString('base64')).join('.');
}
export function decrypt(payload: string) {
  const [iv, tag, ct] = payload.split('.').map((s) => Buffer.from(s, 'base64'));
  const d = createDecipheriv('aes-256-gcm', key(), iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(ct), d.final()]).toString('utf8');
}
