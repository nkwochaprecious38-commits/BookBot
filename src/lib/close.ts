export const CLOSE_STEPS = ['Statements collected', 'Transactions categorized', 'Accounts reconciled', 'Review complete', 'Reports delivered'];
export const ONBOARDING = [
  { key: 'client', label: 'Add your first client', href: '/app/clients' },
  { key: 'account', label: 'Register a bank account', href: '/app/connections' },
  { key: 'import', label: 'Import transactions', href: '/app/transactions' },
  { key: 'categorize', label: 'Run categorization', href: '/app/transactions' },
  { key: 'invite', label: 'Invite a teammate', href: '/app/team' },
  { key: 'plan', label: 'Choose a plan', href: '/app/billing' },
] as const;
