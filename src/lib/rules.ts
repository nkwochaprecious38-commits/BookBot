import { CATEGORIES, type Category } from './categories';
export interface RuleResult { category: Category; confidence: number; reasoning: string }

// Deterministic keyword rules. High-confidence hits are posted without any AI call (and without spending credits).
const RULES: Array<[RegExp, Category, number]> = [
  [/\b(adp|gusto|paychex|payroll|trinet)\b/i, 'Payroll & Wages', 0.97],
  [/\b(aws|amazon web|google workspace|gsuite|microsoft 365|office 365|adobe|slack|zoom|dropbox|github|notion|quickbooks|intuit|openai|shopify)\b/i, 'Software & Subscriptions', 0.96],
  [/\b(facebook ads|meta ads|google ads|linkedin ads|mailchimp|hubspot)\b/i, 'Advertising & Marketing', 0.95],
  [/\b(shell|exxon|chevron|bp |sunoco|wawa|circle k)\b/i, 'Vehicle & Fuel', 0.9],
  [/\b(delta|united air|american air|southwest|marriott|hilton|airbnb|uber|lyft|expedia)\b/i, 'Travel', 0.92],
  [/\b(starbucks|chipotle|mcdonald|doordash|grubhub|restaurant|cafe|pizza)\b/i, 'Meals & Entertainment', 0.88],
  [/\b(staples|office depot|amazon mktp|uline)\b/i, 'Office Supplies', 0.85],
  [/\b(geico|state farm|progressive|hartford|insurance)\b/i, 'Insurance', 0.93],
  [/\b(comcast|verizon|at&t|duke energy|fpl|water util|electric|rent|lease)\b/i, 'Rent & Utilities', 0.9],
  [/\b(irs|eftps|franchise tax|dept of revenue|state tax|license fee)\b/i, 'Taxes & Licenses', 0.95],
  [/\b(monthly fee|service charge|wire fee|overdraft|nsf|maintenance fee)\b/i, 'Bank Fees', 0.97],
  [/\b(interest charge|finance charge|interest paid)\b/i, 'Interest Expense', 0.95],
  [/\b(loan pmt|loan payment|sba|note payment)\b/i, 'Loan Payment', 0.93],
  [/\b(cpa|attorney|law office|legal|consulting|bookkeep)\b/i, 'Professional Fees', 0.86],
  [/\b(transfer|xfer|owner draw|member draw)\b/i, 'Owner Draw / Transfer', 0.8],
  [/\b(stripe payout|square deposit|paypal transfer|customer payment|invoice|deposit)\b/i, 'Revenue', 0.82],
];
export function ruleCategorize(description: string, amount: number): RuleResult {
  for (const [re, category, confidence] of RULES) {
    if (re.test(description)) {
      // sign sanity check: revenue should be a deposit, expenses should be withdrawals
      if (category === 'Revenue' && amount < 0) continue;
      if (category !== 'Revenue' && category !== 'Owner Draw / Transfer' && amount > 0) return { category, confidence: confidence - 0.35, reasoning: 'Keyword match but amount is a deposit; lowered confidence.' };
      return { category, confidence, reasoning: `Matched rule: ${re.source.slice(0, 40)}` };
    }
  }
  return { category: 'Uncategorized', confidence: 0, reasoning: 'No deterministic rule matched.' };
}
export const AUTO_POST_THRESHOLD = 0.9;
export const isCategory = (c: string): c is Category => (CATEGORIES as readonly string[]).includes(c);
