import type { Metadata } from 'next';
import { TitleBar, Prose } from '@/components/site/PageBits';
export const metadata: Metadata = { title: 'Privacy Policy' };
export default function Privacy() {
  return (<><TitleBar kicker="Legal" h="Privacy policy" sub="Last updated December 2026" /><Prose>
    <p><b>Template notice:</b> this policy is a starting template and should be reviewed by qualified counsel before launch.</p>
    <h2>Information we collect</h2><ul><li>Account information: name, email address and firm name.</li><li>Content you provide: clients, transactions, documents, tasks and messages.</li><li>Usage information: feature usage and AI-credit consumption.</li><li>Messages you send through our forms.</li></ul>
    <h2>How we use it</h2><p>To provide and secure the service, process payments, meter usage, respond to requests and improve the product.</p>
    <h2>Service providers</h2><p>We use Supabase for authentication, database and storage; Stripe for payments; and Google’s Gemini API to categorize transaction descriptions and explain review flags. Only the minimum text required for the request (such as a transaction description and amount) is sent to the AI provider.</p>
    <h2>Security</h2><p>See our security page for how data is isolated and encrypted.</p>
    <h2>Your choices</h2><p>You can export or request deletion of your data by contacting us. Firm owners can remove users at any time.</p>
  </Prose></>);
}
