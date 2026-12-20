export const SITE = {
  name: 'BookBot',
  tagline: 'The Future of Bookkeeping',
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? '',
};

export interface NavItem { label: string; href: string }
export const PRODUCT_NAV: NavItem[] = [
  { label: 'Smart Connect', href: '/platform/smart-connect' },
  { label: 'Transaction Manager', href: '/platform/transaction-manager' },
  { label: 'Auto Bank Rec', href: '/platform/auto-bank-rec' },
  { label: 'Documents', href: '/platform/documents' },
  { label: 'Work', href: '/platform/work' },
  { label: 'Password Manager', href: '/platform/password-manager' },
  { label: 'Client & User Management', href: '/platform/client-user-management' },
  { label: 'Onboarding', href: '/platform/onboarding' },
  { label: 'Transaction Insights', href: '/platform/transaction-insights' },
  { label: 'Bot Review', href: '/platform/bot-review' },
  { label: 'Activity Hub', href: '/platform/activity-hub' },
  { label: 'JE Automation', href: '/platform/je-automation' },
  { label: 'Close Tracker', href: '/platform/close-tracker' },
  { label: 'Firm Insights', href: '/platform/firm-insights' },
];
export const WHY_NAV: NavItem[] = [
  { label: 'Savings Calculator', href: '/pricing#calculator' },
  { label: 'Comparisons', href: '/comparisons' },
  { label: 'Case Studies', href: '/case-studies' },
];
export const RESOURCE_NAV: NavItem[] = [
  { label: 'Blog', href: '/blog' },
  { label: 'Tools and Guides', href: '/resources' },
  { label: 'Knowledge Base & Help Center', href: '/knowledge' },
  { label: 'Events & Webinars', href: '/events' },
  { label: 'Strategic Partners', href: '/strategic-partners' },
  { label: 'Find an Accounting Firm', href: '/accounting-partners' },
  { label: 'Security Protocols', href: '/security' },
];
export const COMPANY_NAV: NavItem[] = [
  { label: 'About', href: '/about' }, { label: 'Press', href: '/press' }, { label: 'Careers', href: '/careers' },
  { label: 'Contact', href: '/contact' }, { label: 'Success Stories', href: '/case-studies' },
];
export const RESOURCE_FOOT: NavItem[] = [
  { label: 'Blog', href: '/blog' }, { label: 'Guides and Tools', href: '/resources' }, { label: 'FAQ', href: '/knowledge' },
  { label: 'Accounting Partners', href: '/accounting-partners' }, { label: 'Strategic Partners', href: '/strategic-partners' },
];
