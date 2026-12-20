export interface Post { slug: string; title: string; excerpt: string; date: string; read: string; author: string; art: number; body: Array<{ h?: string; p: string }> }
export const POSTS: Post[] = [
  { slug: 'welcome-to-bookbot', title: 'Welcome to BookBot: Automation Built Around Accounting Firms', date: 'Dec 15, 2026', read: '5 min read', author: 'The BookBot Team', art: 0,
    excerpt: 'Why we built a bookkeeping platform that puts the firm, not the software, in charge of the books…',
    body: [
      { p: 'Most bookkeeping tools were designed for a single business owner. Accounting firms live somewhere else entirely: dozens of clients, one close calendar and a team that needs to know who is doing what. BookBot starts from that reality.' },
      { h: 'What the platform does', p: 'BookBot brings account registers, transaction categorization, bank reconciliation, ledger review, journal-entry schedules, documents, tasks and a firm-wide close tracker into one workspace. Rules handle the obvious work. AI handles the ambiguous work. People handle the judgment calls.' },
      { h: 'Why confidence scores matter', p: 'Every automated decision carries a confidence score. Items above the threshold post on their own; items below it wait in a review queue with the reasoning attached. The goal is not to remove accountants from the loop, but to point their attention at the transactions that deserve it.' },
      { h: 'What comes next', p: 'We are building in the open: live feed integrations, a client portal and direct general-ledger write-back are on the roadmap. Until then, CSV import and export keep your data moving.' },
    ] },
  { slug: 'categorization-confidence-explained', title: 'How Confidence Scores Keep Automated Categorization Honest', date: 'Dec 9, 2026', read: '6 min read', author: 'The BookBot Team', art: 1,
    excerpt: 'A transaction labeled with 55% certainty should not look the same as one labeled with 99%…',
    body: [
      { p: 'Auto-categorization has an obvious failure mode: it is wrong, and nobody notices. Confidence scoring exists to make uncertainty visible.' },
      { h: 'Three layers', p: 'First, deterministic rules catch the unambiguous descriptions, such as payroll providers and software subscriptions. Second, the AI model categorizes what is left and returns a score and a short rationale. Third, a threshold decides whether the result is posted or reviewed.' },
      { h: 'Validate everything', p: 'Model output is constrained to a fixed list of categories and re-validated before it is stored. Unknown transaction ids are discarded. If the service is unavailable, nothing is guessed; the item stays in the queue.' },
      { h: 'Tuning the threshold', p: 'We default to 90%. Firms with a low tolerance for exceptions can raise it; firms with strong reviewers can lower it and rely on Bot Review as a safety net.' },
    ] },
  { slug: '30-day-roadmap-to-bookkeeping-automation', title: 'From Manual to Automated: A 30-Day Roadmap', date: 'Dec 2, 2026', read: '7 min read', author: 'The BookBot Team', art: 2,
    excerpt: 'Manual bookkeeping rarely fails because your team lacks expertise. It fails because repetitive work compounds…',
    body: [
      { p: 'You do not need a six-month implementation to modernize your bookkeeping. Here is a four-week path.' },
      { h: 'Week 1: Pick three clients', p: 'Choose a mix: one simple, one busy, one messy. Add them, register their accounts and import last month’s transactions.' },
      { h: 'Week 2: Categorize and review', p: 'Run categorization, approve the high-confidence items in bulk and work the review queue. Note which descriptions confuse the system and add rules for them.' },
      { h: 'Week 3: Reconcile and review', p: 'Upload statements into Auto Bank Rec, resolve variances and run Bot Review on each ledger.' },
      { h: 'Week 4: Close and expand', p: 'Use the Close Tracker for the first full month-end, then onboard the next ten clients with the process you have proven.' },
    ] },
  { slug: 'month-end-close-checklist', title: 'A Month-End Close Checklist You Can Actually Finish', date: 'Nov 24, 2026', read: '5 min read', author: 'The BookBot Team', art: 3,
    excerpt: 'Five steps, one owner each, and a way to see where every client stands…',
    body: [
      { p: 'A good close checklist is short enough to finish and specific enough to hand off.' },
      { h: 'The five steps', p: '1) Statements collected. 2) Transactions categorized. 3) Accounts reconciled. 4) Ledger reviewed for exceptions. 5) Reports delivered. Each step should have exactly one owner.' },
      { h: 'Make it visible', p: 'The close is a coordination problem. A single grid showing every client by every step replaces the standing status meeting.' },
    ] },
  { slug: 'duplicate-payments-and-outliers', title: 'Catching Duplicate Payments and Outliers Before Your Client Does', date: 'Nov 17, 2026', read: '6 min read', author: 'The BookBot Team', art: 1,
    excerpt: 'Simple statistical checks catch a surprising share of ledger errors…',
    body: [
      { p: 'Most ledger errors are boring: a payment entered twice, a decimal in the wrong place, a deposit coded as an expense.' },
      { h: 'Explainable checks', p: 'Bot Review flags same-payee, same-amount payments within three days; amounts more than 2.5 standard deviations above their category average; sign mismatches; and large uncategorized items. Every flag states its reason.' },
      { h: 'Keep humans in charge', p: 'Flags can be dismissed or resolved, and your decision is preserved when the review is re-run.' },
    ] },
  { slug: 'why-we-encrypt-client-credentials', title: 'Why Client Credentials Deserve Their Own Vault', date: 'Nov 10, 2026', read: '4 min read', author: 'The BookBot Team', art: 0,
    excerpt: 'Spreadsheets of passwords are a liability. Here is what a proper vault does differently…',
    body: [
      { p: 'Client logins are among the most sensitive things your firm holds. They should not live in a spreadsheet, a shared note or a browser autofill.' },
      { h: 'Encrypt before storing', p: 'BookBot encrypts each secret on the server using AES-256-GCM with a unique initialization vector. The database holds ciphertext only.' },
      { h: 'Reveal on demand', p: 'Secrets are never sent to the browser until an authorized teammate explicitly reveals one.' },
    ] },
];
export const getPost = (slug: string) => POSTS.find((p) => p.slug === slug);
