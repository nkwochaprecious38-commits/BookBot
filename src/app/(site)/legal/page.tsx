import type { Metadata } from 'next';
import { TitleBar, Prose } from '@/components/site/PageBits';
export const metadata: Metadata = { title: 'Legal' };
export default function Legal() {
  return (<><TitleBar kicker="Legal" h="Terms of service" sub="Last updated December 2026" /><Prose>
    <p><b>Template notice:</b> these terms are a starting template and should be reviewed by qualified counsel before launch.</p>
    <h2>1. Agreement</h2><p>By creating an account or using BookBot you agree to these terms on behalf of yourself and your firm.</p>
    <h2>2. The service</h2><p>BookBot provides software for bookkeeping workflow automation. Outputs, including AI-suggested categories and review flags, are aids to professional judgment and must be reviewed by a qualified person before reliance.</p>
    <h2>3. Accounts and security</h2><p>You are responsible for activity under your account, for keeping credentials confidential, and for managing the roles of users in your firm.</p>
    <h2>4. Subscriptions and billing</h2><p>Paid plans are billed monthly through Stripe. You may cancel at any time and your plan remains active until the end of the paid period. Fees are non-refundable except where required by law.</p>
    <h2>5. Your data</h2><p>You retain ownership of the data you upload. You grant us the limited right to process it to provide the service. You are responsible for having the right to upload client data.</p>
    <h2>6. Acceptable use</h2><p>Do not misuse the service, attempt to access other firms’ data, or upload unlawful content.</p>
    <h2>7. Disclaimers and liability</h2><p>The service is provided “as is”. To the maximum extent permitted by law, BookBot’s liability is limited to the fees paid in the preceding three months.</p>
    <h2>8. Contact</h2><p>Questions about these terms can be sent through our contact page.</p>
  </Prose></>);
}
