import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  title: { default: 'BookBot | AI Bookkeeping Automation for Accounting Firms', template: '%s | BookBot' },
  description: 'BookBot is AI-powered bookkeeping automation purpose-built for accounting firms: transaction categorization, bank reconciliation, review automation and close tracking in one platform.',
  icons: { icon: '/icon.png' },
  openGraph: { title: 'BookBot', description: 'AI bookkeeping automation built for accounting firms.', type: 'website' },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#101d3d' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
