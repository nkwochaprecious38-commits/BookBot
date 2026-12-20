export const CATEGORIES = [
  'Advertising & Marketing', 'Bank Fees', 'Insurance', 'Interest Expense', 'Meals & Entertainment', 'Office Supplies',
  'Payroll & Wages', 'Professional Fees', 'Rent & Utilities', 'Software & Subscriptions', 'Taxes & Licenses',
  'Travel', 'Vehicle & Fuel', 'Revenue', 'Owner Draw / Transfer', 'Loan Payment', 'Equipment', 'Uncategorized',
] as const;
export type Category = (typeof CATEGORIES)[number];
