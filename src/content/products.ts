import type { MockSpec } from '@/components/site/Mock';

export type Section =
  | { type: 'imageText'; h: string; p: string[]; side?: 'left' | 'right'; mock: MockSpec }
  | { type: 'center'; h: string; p: string[]; mock: MockSpec }
  | { type: 'twoCol'; left: { h: string; p: string[] }; right: { h: string; p: string[] } };
export interface Product {
  slug: string; name: string; module: string; status?: string; short: string; kicker: string; heroBody: string;
  sections: Section[]; faq: Array<[string, string]>;
}

export const PRODUCTS: Product[] = [
  {
    slug: 'smart-connect', name: 'Smart Connect', module: 'connections',
    short: 'Keep every client bank and card account linked, visible and reconciled-ready.',
    kicker: 'One place to see every client account',
    heroBody: 'Stop chasing statements and resetting logins. Smart Connect gives your team a live register of every client bank, card and loan account, with balances, connection health and transaction detail one click away.',
    sections: [
      { type: 'imageText', h: 'Set up an account in under a minute', side: 'left',
        p: ['Add each client institution once, label the account, and BookBot tracks its type, balance and health from then on. Your team stops asking clients for screenshots and starts the close with the data already in the building.', 'Every connection is scoped to the client entity and the firm that owns it, so staff only ever see the accounts they are assigned to.'],
        mock: { title: 'Smart Connect', sub: 'DEMO · Harbor Dental Group', layout: 'table', cols: ['Account', 'Institution', 'Balance', 'Status'], stats: [['Cash available', '$20,514'], ['Credit used', '$109,512'], ['Net cash', '-$88,998']], rows: [['Operating checking ••4821', 'First Coastal Bank', '$14,220', 'ok'], ['Business Platinum ••1009', 'Amex', '-$9,512', 'ok'], ['Savings ••7710', 'First Coastal Bank', '$6,294', 'warn'], ['Line of credit ••3302', 'Regional CU', '-$100,000', 'bad']] } },
      { type: 'center', h: 'Know the moment an account needs attention',
        p: ['Connection health is surfaced on one screen: connected, disconnected, or needs attention. Cash available, credit used and net cash are rolled up per client so you can spot a problem before the close deadline does.', 'Pull a transaction-level view for any account, and drop a CSV of statement lines straight into Transaction Manager when a feed is unavailable.'],
        mock: { title: 'Smart Connect', sub: 'Consolidated view', layout: 'table', cols: ['Account', 'Institution', 'Balance', 'Status'], stats: [['Connected', '18'], ['Needs attention', '2'], ['Net cash', '$412,090']], rows: [['Payroll ••0042', 'Metro Bank', '$52,114', 'ok'], ['Ops ••8831', 'Metro Bank', '$131,008', 'ok'], ['Visa ••5520', 'Capital Card', '-$21,300', 'ok'], ['Reserve ••9014', 'Harbor Savings', '$250,268', 'warn']] } },
      { type: 'twoCol', left: { h: 'Your view of every client is efficient…', p: ['A consolidated dashboard covers connection status, balances and aggregate cash across the whole book of business.', 'Filter by client, institution or status and export what you see for your own working papers.'] }, right: { h: 'And all in one secure spot.', p: ['Connection records live in your firm’s private workspace with row-level isolation, so one firm can never read another’s data.', 'Credentials are never stored in plain text; anything sensitive belongs in the encrypted Password Manager.'] } },
    ],
    faq: [
      ['What is Smart Connect?', 'It is the account register inside BookBot. It tracks each client’s bank, card and loan accounts, their balances and their connection health, and feeds Transaction Manager and Auto Bank Rec.'],
      ['Which account types can I track?', 'Checking, savings, credit card, line of credit, loan and money market accounts. Transaction-level work is available for checking, savings and credit cards.'],
      ['Is there a limit on connections?', 'No per-account limit. Your plan limits the number of client entities, not the number of accounts per client.'],
      ['Do live bank feeds work today?', 'Direct institution feeds require a data-aggregation partner, which is configured per deployment. Out of the box you can add accounts manually and import statement or transaction CSVs.'],
      ['Is Smart Connect extra?', 'No. It is included in every BookBot plan.'],
    ],
  },
  {
    slug: 'transaction-manager', name: 'Transaction Manager', module: 'transactions',
    short: 'AI categorization that posts the sure things and routes the rest to your team.',
    kicker: 'Categorize at the speed of automation',
    heroBody: 'Every transaction is scored. High-confidence items are categorized automatically; anything uncertain lands in a review queue with the reasoning attached, so humans spend their time only where judgment is needed.',
    sections: [
      { type: 'imageText', h: 'Rules first, AI second, humans last', side: 'left',
        p: ['A deterministic rules engine handles the obvious items instantly and for free. Only ambiguous descriptions are sent to the Gemini model, which returns a category, a confidence score and a one-line rationale.', 'Anything under the confidence threshold is queued for review instead of being posted, so accuracy never depends on a lucky guess.'],
        mock: { title: 'Transaction Manager', sub: 'Review queue · 14 items', layout: 'table', cols: ['Description', 'Category', 'Amount', 'Status'], stats: [['Auto-posted', '412'], ['Needs review', '14'], ['Automation', '96%']], rows: [['ADOBE *CREATIVE CLOUD', 'Software', '-$54.99', 'ok'], ['SHELL OIL 5741', 'Vehicle & Fuel', '-$62.10', 'ok'], ['ACH VENDOR 88213', 'Uncategorized', '-$1,240.00', 'warn'], ['STRIPE PAYOUT', 'Revenue', '$4,312.55', 'ok']] } },
      { type: 'center', h: 'A review queue built for speed',
        p: ['Approve, reclassify or reject in a click. Bulk-approve everything the model was confident about, or step through the exceptions one at a time.', 'Every decision is recorded, so the next month’s results reflect what your reviewers taught the system.'],
        mock: { title: 'Review queue', sub: 'Harbor Dental Group · November', layout: 'table', cols: ['Description', 'Suggested', 'Amount', 'Status'], rows: [['VENDOR 88213 ACH', 'Professional Fees', '-$1,240.00', 'warn'], ['CHECK 1042', 'Uncategorized', '-$800.00', 'warn'], ['TRANSFER FROM SAV', 'Owner Draw / Transfer', '$2,000.00', 'info'], ['COSTCO WHSE', 'Office Supplies', '-$212.44', 'warn']] } },
      { type: 'twoCol', left: { h: 'Spend AI only where it matters…', p: ['Each AI action is metered against your plan so you always know your remaining credits, and rule-matched items cost nothing.'] }, right: { h: 'And keep a clean audit trail.', p: ['Every transaction keeps its source, suggested category, confidence and reviewer decision for easy audit support.'] } },
    ],
    faq: [
      ['How does categorization work?', 'Transactions pass through keyword rules first. Unmatched items are sent in batches to Gemini with a schema-constrained response, which is validated before anything is saved.'],
      ['What is the auto-post threshold?', 'Items at or above 90% confidence are posted automatically. Everything below goes to the review queue.'],
      ['What happens if the AI service is unavailable?', 'The rules engine still runs, and unresolved items simply stay in the queue. Nothing is silently guessed.'],
      ['Can I import transactions?', 'Yes. Upload a CSV (date, description, amount) for any client and account.'],
      ['Do I pay per transaction?', 'No. Rule-based categorization is unlimited; AI actions draw from your plan’s monthly credits.'],
    ],
  },
  {
    slug: 'auto-bank-rec', name: 'Auto Bank Rec', module: 'bank-rec', status: 'Beta',
    short: 'Match statements to the ledger automatically and surface only the variance.',
    kicker: 'Reconciliations that mostly do themselves',
    heroBody: 'Upload a statement and BookBot matches every line to your ledger using exact-cent arithmetic and a date window. You review the handful of items that do not tie out, not the hundreds that do.',
    sections: [
      { type: 'imageText', h: 'Exact-cent matching, no black box', side: 'left',
        p: ['Statement lines are matched to ledger transactions on amount and date proximity, one-to-one. The math runs in integer cents, so variances are never an artifact of floating-point rounding.', 'You see precisely which statement lines have no ledger partner and which ledger entries were never on the statement.'],
        mock: { title: 'Auto Bank Rec', sub: 'Operating ••4821 · Nov 30', layout: 'table', cols: ['Item', 'Side', 'Amount', 'Status'], stats: [['Statement', '$14,220.10'], ['Ledger', '$14,020.10'], ['Variance', '$200.00']], rows: [['Matched', '— 61 items', '', 'ok'], ['Bank fee 11/29', 'Statement only', '-$25.00', 'warn'], ['Check 1042', 'Ledger only', '-$225.00', 'warn']] } },
      { type: 'center', h: 'From variance to resolved in one screen',
        p: ['Each reconciliation stores its statement balance, ledger balance, variance and unmatched items, so the work is reviewable later and reusable next month.', 'Mark a reconciliation resolved once every difference is explained.'],
        mock: { title: 'Reconciliations', sub: 'History', layout: 'table', cols: ['Period', 'Account', 'Variance', 'Status'], rows: [['Nov 2026', 'Operating ••4821', '$0.00', 'ok'], ['Oct 2026', 'Operating ••4821', '$0.00', 'ok'], ['Nov 2026', 'Visa ••5520', '$41.20', 'warn']] } },
      { type: 'twoCol', left: { h: 'Built for statement CSVs…', p: ['Drop in a CSV export from any bank. Quoted fields, parentheses negatives and dollar signs are all handled.'] }, right: { h: 'And ready for more.', p: ['The matching engine is a standalone module, so PDF extraction and feed-based statements can plug in without changing the workflow.'] } },
    ],
    faq: [
      ['Is Auto Bank Rec fully automatic?', 'Matching is automatic; sign-off is human. You decide when a reconciliation is resolved.'],
      ['What file formats are supported?', 'CSV statements with date, description and amount columns.'],
      ['How are dates handled?', 'A line matches a ledger entry with the same amount within a five-day window, choosing the closest date.'],
      ['Why is it marked beta?', 'PDF statement parsing is not yet included; CSV reconciliation is production-ready.'],
    ],
  },
  {
    slug: 'documents', name: 'Documents', module: 'documents',
    short: 'Secure, searchable storage with a standard folder structure for every client.',
    kicker: 'Every client file, exactly where you expect it',
    heroBody: 'Stop hunting through email and shared drives. Documents keeps statements, receipts, tax forms and workpapers in private, per-firm storage, organized by client and folder.',
    sections: [
      { type: 'imageText', h: 'Upload once, find it forever', side: 'left',
        p: ['Drag files into a client folder and they are stored in private cloud storage under your firm’s own namespace. Search by file name, filter by client or folder, and download through short-lived signed links.', 'Storage rules are enforced by the database itself, so a link that is not yours simply does not resolve.'],
        mock: { title: 'Documents', sub: 'Harbor Dental Group', layout: 'table', cols: ['File', 'Folder', 'Size', 'Status'], stats: [['Files', '248'], ['Storage', '1.2 GB'], ['This month', '31']], rows: [['Nov-statement.pdf', 'Bank statements', '412 KB', 'ok'], ['W9-vendor.pdf', 'Tax forms', '88 KB', 'ok'], ['Receipt-0412.jpg', 'Receipts', '1.1 MB', 'info'], ['Engagement-letter.pdf', 'Contracts', '230 KB', 'ok']] } },
      { type: 'twoCol', left: { h: 'A standard structure for every client…', p: ['Consistent folders mean any teammate can pick up any client without a tour.'] }, right: { h: 'With access that follows your roles.', p: ['Viewers can open files; members and admins can upload and delete. Nothing is public.'] } },
    ],
    faq: [
      ['Is there a storage limit?', 'Documents are stored in your Supabase project’s storage, so capacity follows that project’s plan.'],
      ['How are files secured?', 'Files live in a private bucket. Access requires an authenticated session and membership in the owning firm.'],
      ['Can clients upload?', 'Client portal uploads are on the roadmap; today your firm’s users upload on their behalf.'],
    ],
  },
  {
    slug: 'work', name: 'Work', module: 'work',
    short: 'Tasks and projects for the whole firm, tied to the clients they belong to.',
    kicker: 'Everything your team owes, in one board',
    heroBody: 'Create tasks, group them into projects, assign them and set due dates. Recurring work reappears on schedule so month-end never depends on someone’s memory.',
    sections: [
      { type: 'imageText', h: 'A board your whole team can work from', side: 'left',
        p: ['Move work across to-do, in-progress, blocked and done. Filter by client, project or assignee and see what is overdue at a glance.', 'Link every task to a client so the context is always one click away.'],
        mock: { title: 'Work', sub: 'All projects', layout: 'kanban', rows: [['Collect Oct statements', 'Harbor Dental'], ['Reconcile Visa', 'Pine & Co'], ['Send CFO questions', 'Northwind'], ['Review bot flags', 'Harbor Dental'], ['Payroll accrual JE', 'Pine & Co'], ['Close sign-off', 'Northwind'], ['1099 prep', 'Harbor Dental'], ['Sales tax filing', 'Pine & Co'], ['Engagement letter', 'Northwind']] } },
      { type: 'twoCol', left: { h: 'Recurring tasks that run themselves…', p: ['Set weekly, monthly or quarterly cadence on any task template.'] }, right: { h: 'Priority and due dates that mean something.', p: ['High-priority items and overdue work are highlighted across the dashboard.'] } },
    ],
    faq: [
      ['Can I assign work to teammates?', 'Yes. Assign to any member of your firm and filter by assignee.'],
      ['Are tasks tied to clients?', 'Optionally. A task can belong to a client, a project, both, or neither.'],
      ['Can viewers edit tasks?', 'No. Viewer is a read-only role.'],
    ],
  },
  {
    slug: 'password-manager', name: 'Password Manager', module: 'passwords',
    short: 'An encrypted vault for client logins, with no more spreadsheets or sticky notes.',
    kicker: 'Client credentials, finally safe',
    heroBody: 'Store the logins your team needs for client portals and tax sites in a vault encrypted on the server with AES-256-GCM. Secrets are only decrypted when an authorized teammate asks to reveal one.',
    sections: [
      { type: 'imageText', h: 'Encrypted before it touches the database', side: 'left',
        p: ['Each secret is encrypted with a key that never leaves the server environment. The database stores only ciphertext, so even a database export reveals nothing usable.', 'Reveal and copy actions happen over an authenticated request and are limited to owners, admins and members.'],
        mock: { title: 'Password Manager', sub: 'Vault · 23 entries', layout: 'vault', rows: [['IRS e-Services', 'Harbor Dental'], ['State DOR portal', 'Pine & Co'], ['Payroll provider', 'Northwind'], ['Merchant processor', 'Harbor Dental']] } },
      { type: 'twoCol', left: { h: 'Organized by client…', p: ['Attach each credential to the client it belongs to and find it when you need it.'] }, right: { h: 'And governed by roles.', p: ['Viewers never see secrets. Everyone else only sees them after an explicit reveal.'] } },
    ],
    faq: [
      ['How are passwords encrypted?', 'AES-256-GCM with a unique random IV per secret. The key is held in a server-only environment variable.'],
      ['Can BookBot staff read my vault?', 'Secrets are encrypted with a key you control in your own deployment.'],
      ['What if I lose the key?', 'Encrypted secrets cannot be recovered without it. Back it up in your secrets manager.'],
    ],
  },
  {
    slug: 'client-user-management', name: 'Client & User Management', module: 'clients',
    short: 'Control who can see which clients, and what they are allowed to do.',
    kicker: 'Your book of business, under control',
    heroBody: 'Add client entities, track their status from onboarding to active, and invite teammates with owner, admin, member or viewer roles. Permissions are enforced in the database, not just the interface.',
    sections: [
      { type: 'imageText', h: 'Every client entity in one directory', side: 'left',
        p: ['Capture entity type, industry and primary contact, then move each client through onboarding, active and paused states.', 'Your plan sets how many client entities you can run; the dashboard shows exactly where you stand.'],
        mock: { title: 'Clients', sub: '12 entities', layout: 'table', cols: ['Client', 'Industry', 'Entity', 'Status'], stats: [['Active', '9'], ['Onboarding', '2'], ['Plan limit', '12 / 40']], rows: [['Harbor Dental Group', 'Healthcare', 'S-Corp', 'ok'], ['Pine & Co Design', 'Creative', 'LLC', 'ok'], ['Northwind Logistics', 'Transport', 'C-Corp', 'info'], ['Alder Street Cafe', 'Food service', 'LLC', 'warn']] } },
      { type: 'twoCol', left: { h: 'Invite your team…', p: ['Send an invite to any email. When they sign up with that address they land directly in your firm.'] }, right: { h: 'Roles that are actually enforced.', p: ['Owners and admins manage people and billing; members do the work; viewers read.'] } },
    ],
    faq: [
      ['What are the roles?', 'Owner, Admin, Member and Viewer. Only owners and admins can manage users and billing.'],
      ['How do invitations work?', 'Invite by email. The invitee signs up with the same address and joins your firm automatically.'],
      ['Is there a client limit?', 'Yes, per plan: 10, 40 or unlimited client entities.'],
    ],
  },
  {
    slug: 'onboarding', name: 'Onboarding', module: 'onboarding',
    short: 'A guided checklist that takes a new firm from sign-up to first close.',
    kicker: 'From sign-up to first close, step by step',
    heroBody: 'No implementation project required. The onboarding checklist walks you through adding clients, connecting accounts, importing transactions and inviting your team, and tracks your progress as you go.',
    sections: [
      { type: 'imageText', h: 'Self-guided, with progress you can see', side: 'left',
        p: ['Each step links directly to the screen where it gets done. Steps complete automatically when you have the data to prove it, or you can check them off yourself.', 'The checklist stays on your dashboard until every step is finished.'],
        mock: { title: 'Getting started', sub: '4 of 7 complete', layout: 'checklist', rows: [['Create your firm workspace', 'ok'], ['Add your first client', 'ok'], ['Register a bank account', 'ok'], ['Import transactions', 'ok'], ['Run AI categorization', 'todo'], ['Invite a teammate', 'todo'], ['Choose a plan', 'todo']] } },
      { type: 'twoCol', left: { h: 'Support when you want it…', p: ['Everything is documented in the Knowledge Base, and plan-based support options add a human when you need one.'] }, right: { h: 'And nothing you do not need.', p: ['No training required to start. Most firms finish the checklist in an afternoon.'] } },
    ],
    faq: [
      ['How long does onboarding take?', 'Most firms complete the checklist in a single sitting.'],
      ['Do I need a call with your team?', 'Not to get started. You can reach us any time through the contact page.'],
      ['Can I skip steps?', 'Yes. Every step is optional and can be checked off manually.'],
    ],
  },
  {
    slug: 'transaction-insights', name: 'Transaction Insights', module: 'insights',
    short: 'A report card on how much of each client’s books the automation handled.',
    kicker: 'See what the automation actually did',
    heroBody: 'Transaction Insights shows, per client and per month, how many transactions were auto-categorized, how many needed review and how your reviewers changed the outcome, so you can prove and improve your automation rate.',
    sections: [
      { type: 'imageText', h: 'Automation rate, measured', side: 'left',
        p: ['See the share of transactions posted automatically, the share routed to review and the average model confidence, trended month over month.', 'Spot the clients whose descriptions confuse the model and fix them with a rule.'],
        mock: { title: 'Transaction Insights', sub: 'Last 10 months', layout: 'chart', stats: [['Automation rate', '94%'], ['Avg confidence', '0.93'], ['Reviewed', '6%']] } },
      { type: 'twoCol', left: { h: 'Per-client breakdowns…', p: ['Rank clients by automation rate and review volume.'] }, right: { h: 'Category mix at a glance.', p: ['Understand where each client’s spending goes with a clean category distribution.'] } },
    ],
    faq: [
      ['How is automation rate defined?', 'The share of transactions auto-posted without human review in the selected period.'],
      ['Can I filter by client?', 'Yes. View the whole firm or any single client.'],
    ],
  },
  {
    slug: 'bot-review', name: 'Bot Review', module: 'bot-review',
    short: 'Automated ledger review that flags duplicates, outliers and mismatches.',
    kicker: 'A second set of eyes on every ledger',
    heroBody: 'Bot Review scans each client’s transactions for possible duplicates, unusual amounts, sign mismatches and large uncategorized items, then lists them by severity so reviewers can clear exceptions instead of reading every line.',
    sections: [
      { type: 'imageText', h: 'Transparent, explainable flags', side: 'left',
        p: ['Findings come from statistical and rule-based checks, so each flag states exactly why it was raised, such as “3.8 standard deviations above the category average”.', 'Optionally ask the AI model to turn a flag into a plain-English explanation and suggested next step.'],
        mock: { title: 'Bot Review', sub: 'Harbor Dental · November', layout: 'table', cols: ['Transaction', 'Flag', 'Amount', 'Severity'], stats: [['Open flags', '7'], ['High', '2'], ['Cleared', '31']], rows: [['VENDOR 88213', 'Possible duplicate', '-$1,240.00', 'bad'], ['COSTCO WHSE', 'Amount outlier', '-$912.00', 'warn'], ['ATM CASH', 'Round cash', '-$500.00', 'info'], ['STRIPE PAYOUT', 'Sign mismatch', '-$40.00', 'warn']] } },
      { type: 'twoCol', left: { h: 'Dismiss, resolve, move on…', p: ['Every flag can be dismissed or resolved, and the decision is kept.'] }, right: { h: 'Re-run any time.', p: ['Rescan after fixing categories and watch the exceptions fall.'] } },
    ],
    faq: [
      ['What does Bot Review check?', 'Duplicate payments, amount outliers by category, revenue/withdrawal sign mismatches, large uncategorized items and round-dollar cash movements.'],
      ['Does it use AI?', 'Detection is deterministic. AI is optional and only used to explain a flag in plain English.'],
      ['Will it create duplicates when re-run?', 'No. Re-running replaces open flags and preserves your dismissed and resolved decisions.'],
    ],
  },
  {
    slug: 'activity-hub', name: 'Activity Hub', module: 'activity',
    short: 'One thread for every question, request and update between your team and clients.',
    kicker: 'Communication that stays with the work',
    heroBody: 'Post questions, make client requests and reply in threads attached to the client they concern. Everything is searchable and nothing is trapped in someone’s inbox.',
    sections: [
      { type: 'imageText', h: 'Conversations tied to context', side: 'left',
        p: ['Start a thread on a client, ask a question about a transaction or request a missing document. Mark requests resolved when the answer arrives.', 'Notifications keep the right people informed without email chains.'],
        mock: { title: 'Activity Hub', sub: 'All clients', layout: 'thread', rows: [['Priya', 'Harbor Dental', 'Can you confirm the $1,240 payment on 11/14 is for the lab invoice?'], ['Marcus', 'Pine & Co', 'Uploaded October statements. Reconciling the Visa next.'], ['Dana', 'Northwind', 'Request: please send the loan agreement for the new truck.']] } },
      { type: 'twoCol', left: { h: 'Requests with a clear owner…', p: ['Turn any message into a request and track it until it is resolved.'] }, right: { h: 'A history you can trust.', p: ['Every message is timestamped and attributed for easy reference at review time.'] } },
    ],
    faq: [
      ['Can clients reply?', 'Client-facing portal access is on the roadmap; today the hub is for your firm’s team.'],
      ['Are messages private?', 'Yes. Only members of your firm can read them.'],
    ],
  },
  {
    slug: 'je-automation', name: 'JE Automation', module: 'je',
    short: 'Generate loan, prepaid and depreciation journal entries from a schedule.',
    kicker: 'Recurring entries without the spreadsheet',
    heroBody: 'Enter a loan, a prepaid expense or an asset once and BookBot produces the full schedule of journal entries, down to the cent, ready to review and export.',
    sections: [
      { type: 'imageText', h: 'Exact schedules, every period', side: 'left',
        p: ['Loan schedules split every payment into interest and principal and clear the balance exactly on the final payment. Straight-line schedules spread prepaids and depreciation evenly, with the last period absorbing rounding.', 'Everything is calculated deterministically in integer cents. AI is never used for the math.'],
        mock: { title: 'JE Automation', sub: 'Equipment loan · 36 months @ 6.5%', layout: 'schedule', rows: [['Jan 2027', 'Interest', '$135.42', 'Dr 7010'], ['Jan 2027', 'Principal', '$634.18', 'Dr 2400'], ['Feb 2027', 'Interest', '$131.99', 'Dr 7010'], ['Feb 2027', 'Principal', '$637.61', 'Dr 2400']] } },
      { type: 'twoCol', left: { h: 'Review before you post…', p: ['Schedules begin as drafts. Review, then mark posted when they are in the ledger.'] }, right: { h: 'Export anywhere.', p: ['Download entries as CSV for import into your general ledger.'] } },
    ],
    faq: [
      ['Which schedules are supported?', 'Level-payment loans, straight-line prepaid expenses and straight-line depreciation.'],
      ['Does it post to my GL?', 'Entries export as CSV for import. Direct GL write-back is on the roadmap.'],
      ['How is rounding handled?', 'All amounts are computed in cents, and the final period is adjusted so totals tie out exactly.'],
    ],
  },
  {
    slug: 'close-tracker', name: 'Close Tracker', module: 'close',
    short: 'See every client’s month-end close status across the firm.',
    kicker: 'Month-end, finally under control',
    heroBody: 'A firm-wide grid shows every client and every close step for the month. Tick steps off as they finish and see instantly who is on track and who is stuck.',
    sections: [
      { type: 'imageText', h: 'A grid the whole team can trust', side: 'left',
        p: ['Standard steps (statements collected, transactions categorized, accounts reconciled, review complete, reports delivered) are created for each client and month automatically.', 'Progress rolls up to a percentage per client and for the whole firm.'],
        mock: { title: 'Close Tracker', sub: 'November 2026', layout: 'checklist', rows: [['Statements collected', 'ok'], ['Transactions categorized', 'ok'], ['Accounts reconciled', 'ok'], ['Bot Review cleared', 'todo'], ['Reports delivered', 'todo']] } },
      { type: 'twoCol', left: { h: 'Firm-wide or client-level…', p: ['Zoom out to see everyone, or into one client to see the details.'] }, right: { h: 'No more status meetings.', p: ['The tracker answers “where are we?” without a standing call.'] } },
    ],
    faq: [
      ['Can I customize the steps?', 'The default steps cover a standard close; custom steps can be added in a future release.'],
      ['Does it cover prior months?', 'Yes. Pick any month from the selector.'],
    ],
  },
  {
    slug: 'firm-insights', name: 'Firm Insights', module: 'insights',
    short: 'Real-time visibility into automation, workload and platform usage.',
    kicker: 'Run the firm on data, not hunches',
    heroBody: 'Firm Insights rolls up clients, connections, transactions, review load, open tasks and AI usage into one dashboard, so owners can see capacity and efficiency in real time.',
    sections: [
      { type: 'imageText', h: 'Your firm at a glance', side: 'left',
        p: ['Track active clients, transactions processed, automation rate, open flags, overdue tasks and remaining AI credits without exporting a thing.', 'Everything updates as your team works.'],
        mock: { title: 'Firm Insights', sub: 'Dashboard', layout: 'chart', stats: [['Active clients', '24'], ['Automation rate', '94%'], ['Credits left', '2,410']] } },
      { type: 'twoCol', left: { h: 'Capacity you can plan around…', p: ['See which clients consume the most review time and rebalance accordingly.'] }, right: { h: 'Usage that is never a surprise.', p: ['Monitor AI credits and plan limits so you upgrade on your terms.'] } },
    ],
    faq: [
      ['Where do I find Firm Insights?', 'It is the home screen of the application.'],
      ['Is it real-time?', 'Yes. Figures are computed from live data on every load.'],
    ],
  },
];
export const getProduct = (slug: string) => PRODUCTS.find((p) => p.slug === slug);
