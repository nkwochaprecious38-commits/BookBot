// Content for secondary marketing pages. Copy is original; claims are limited to what the product actually does.
export const COMPARE_CATEGORIES = {
  outsourced: { label: 'outsourced bookkeeping service', strengths: 'Hands-off for the client; the provider does the work.', gaps: ['Your firm depends on a third party’s staffing and turnaround.', 'Margins are shared with the provider.', 'Less direct visibility into day-to-day ledger activity.'], us: 'BookBot keeps the work in your firm and automates the repetitive parts, so you keep the client relationship and the margin.' },
  software: { label: 'bookkeeping automation software', strengths: 'Purpose-built tooling for transaction handling.', gaps: ['May be designed around a single business rather than a multi-client firm.', 'Review, reconciliation and close tracking can live in separate tools.'], us: 'BookBot combines categorization, reconciliation, review, documents, tasks and a firm-wide close grid in one workspace.' },
  ap: { label: 'receipt and payables automation tool', strengths: 'Strong at capturing documents and extracting data.', gaps: ['Focused on documents and payables rather than the whole bookkeeping workflow.', 'Typically needs to be paired with other tools for reconciliation and close.'], us: 'BookBot covers the full bookkeeping loop: connect, categorize, reconcile, review and close.' },
  ai: { label: 'AI accounting assistant', strengths: 'Modern AI-first experience.', gaps: ['Autonomous output can be hard to audit.', 'Firm-level workflow and permissions vary widely.'], us: 'BookBot pairs AI with deterministic rules, confidence thresholds and a human review queue, and keeps an audit trail of every decision.' },
} as const;
export const COMPETITORS: Array<{ slug: string; name: string; cat: keyof typeof COMPARE_CATEGORIES }> = [
  { slug: 'auditoria', name: 'Auditoria', cat: 'ap' }, { slug: 'bench', name: 'Bench', cat: 'outsourced' }, { slug: 'bookstime', name: 'BooksTime', cat: 'outsourced' },
  { slug: 'booke-ai', name: 'Booke AI', cat: 'ai' }, { slug: 'ceterus', name: 'Ceterus', cat: 'outsourced' }, { slug: 'corpay-one', name: 'Corpay One', cat: 'ap' },
  { slug: 'dext', name: 'Dext', cat: 'ap' }, { slug: 'docyt', name: 'Docyt', cat: 'ai' }, { slug: 'integra', name: 'Integra', cat: 'outsourced' },
  { slug: 'keeper', name: 'Keeper', cat: 'software' }, { slug: 'sage-network', name: 'Sage Network', cat: 'software' }, { slug: 'outsourcing', name: 'Outsourcing', cat: 'outsourced' },
  { slug: 'pilot', name: 'Pilot', cat: 'outsourced' }, { slug: 'sentient', name: 'Sentient', cat: 'outsourced' }, { slug: 'smartbooks', name: 'SmartBooks', cat: 'outsourced' },
  { slug: 'toa', name: 'TOA', cat: 'outsourced' }, { slug: 'veryfi', name: 'Veryfi', cat: 'ap' }, { slug: 'zeni', name: 'Zeni', cat: 'ai' },
];

// Illustrative scenarios. These are NOT customer testimonials: BookBot is a new product and the firms below are fictional.
export const SCENARIOS = [
  { slug: 'scaling-a-cas-practice', firm: 'Fictional: Meridian CPAs', title: 'Scaling an advisory practice without adding headcount', stat: '2x', statLabel: 'client capacity (modelled)', summary: 'A mid-sized firm replaces manual categorization with rules plus AI and moves reviewers onto exceptions.', art: 0,
    body: ['The firm’s staff spent most of each close keying and categorizing transactions. Modelled on a typical 25-client book with roughly 400 transactions per client per month, automation of 85–95% of lines moves the bulk of the work from entry to review.', 'The firm uses the review queue to approve high-confidence items in bulk and spends its saved hours on advisory deliverables.'] },
  { slug: 'cutting-reconciliation-time', firm: 'Fictional: Larkspur & Associates', title: 'Cutting reconciliation time with exact-cent matching', stat: '50%', statLabel: 'fewer manual match checks (modelled)', summary: 'Statements are matched to the ledger automatically; staff only handle variances.', art: 1,
    body: ['Reconciliation was a line-by-line tick-and-tie exercise. With CSV statements matched on exact amount and date window, the team reviews only unmatched statement lines and orphaned ledger entries.', 'Resolved reconciliations are stored, so the following month starts from a clean history.'] },
  { slug: 'a-visible-close', firm: 'Fictional: Northgate Accounting', title: 'A month-end close everyone can see', stat: '1 grid', statLabel: 'replaces the weekly status meeting', summary: 'The firm tracks every client and step in a single grid.', art: 2,
    body: ['Status lived in email and memory. A single close grid made blockers visible early, and standing check-ins became exceptions-only conversations.'] },
  { slug: 'securing-client-credentials', firm: 'Fictional: Ashford Tax & Books', title: 'Retiring the credentials spreadsheet', stat: '0', statLabel: 'plaintext passwords in shared files', summary: 'Logins move into an encrypted vault with role-based access.', art: 3,
    body: ['A shared spreadsheet of client logins was the firm’s largest security risk. Moving each entry to an encrypted vault, tied to the client record and gated by role, closed the gap in an afternoon.'] },
];
export const GUIDES = [
  { title: 'The Month-End Close Checklist', desc: 'A five-step close you can hand to any teammate.', href: '/blog/month-end-close-checklist', tag: 'Guide' },
  { title: '30-Day Automation Roadmap', desc: 'A four-week plan to go from manual to automated.', href: '/blog/30-day-roadmap-to-bookkeeping-automation', tag: 'Guide' },
  { title: 'Confidence Scores Explained', desc: 'How thresholds keep automated categorization honest.', href: '/blog/categorization-confidence-explained', tag: 'Guide' },
  { title: 'Savings Calculator', desc: 'Estimate the hours and dollars automation can return.', href: '/pricing#calculator', tag: 'Tool' },
  { title: 'Loan & Depreciation Schedule Calculator', desc: 'Generate exact amortization schedules, free, no sign-up.', href: '/resources/amortization-calculator', tag: 'Tool' },
  { title: 'Statement CSV Template', desc: 'The column format Auto Bank Rec expects.', href: '/templates/statement-template.csv', tag: 'Template' },
];
export const KB: Array<{ cat: string; q: string; a: string }> = [
  { cat: 'Getting started', q: 'How do I get started?', a: 'Create an account, then follow the onboarding checklist on your dashboard: add a client, register an account, import transactions, and run categorization.' },
  { cat: 'Getting started', q: 'Do I need a credit card to sign up?', a: 'No. New firms start in a free sandbox with limited clients and AI credits. Choose a plan when you are ready.' },
  { cat: 'Getting started', q: 'How do I invite my team?', a: 'Go to Team, enter an email and role. When they sign up with that address they join your firm automatically.' },
  { cat: 'Transactions', q: 'What CSV format should I import?', a: 'Three columns: date, description, amount. Negative amounts are money out. A header row is optional.' },
  { cat: 'Transactions', q: 'Why is a transaction in the review queue?', a: 'Its confidence was below 90%, or no rule or AI category could be assigned. Approve it or choose the right category.' },
  { cat: 'Transactions', q: 'What counts as an AI credit?', a: 'One credit is one transaction sent to the AI model for categorization, or one AI explanation of a Bot Review flag. Rule-based categorization is free.' },
  { cat: 'Reconciliation', q: 'How does matching work?', a: 'Statement lines are paired with ledger transactions of the exact same amount within five days, choosing the closest date, one-to-one.' },
  { cat: 'Reconciliation', q: 'Why is there a variance?', a: 'The variance is statement total minus ledger total. Unmatched items on either side explain it.' },
  { cat: 'Billing', q: 'How do I upgrade?', a: 'Open Billing and choose a plan. You will complete payment on Stripe; your plan activates when the payment is confirmed.' },
  { cat: 'Billing', q: 'My payment went through but my plan is not active.', a: 'Activation is triggered by Stripe’s confirmation to our server, which normally takes seconds. If it does not appear, contact us from the Contact page with your account email.' },
  { cat: 'Billing', q: 'What are the plan limits?', a: 'Starter: 10 clients, 500 AI actions a month. Growth: 40 clients, 3,000 AI actions. Scale: unlimited clients, 15,000 AI actions.' },
  { cat: 'Security', q: 'How are passwords in the vault protected?', a: 'Encrypted server-side with AES-256-GCM before storage, revealed only on explicit request by authorized users.' },
  { cat: 'Security', q: 'Can another firm see my data?', a: 'No. Row Level Security in the database restricts every row to members of the owning firm.' },
];
