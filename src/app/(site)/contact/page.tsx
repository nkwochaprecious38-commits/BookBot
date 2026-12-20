import type { Metadata } from 'next';
import { SpaceHeroBlock } from '@/components/site/Sections';
import LeadForm from '@/components/site/LeadForm';
export const metadata: Metadata = { title: 'Contact', description: 'Talk to BookBot sales or support.' };
export default function Contact() {
  return (
    <>
      <SpaceHeroBlock title="Hello." kicker="Need to get in touch with our Support or Sales team? We’re all ears (and eyes)." cta={false} align="left" />
      <section className="bg-white py-[70px]"><div className="wrap max-w-[1100px] grid gap-14 md:grid-cols-[1fr_1.2fr]">
        <div><h2>Let’s chat.</h2><h4 className="mt-3 !text-[#222]">Who do you need to get in touch with?</h4>
          <p className="copy mt-5">Choose a topic and send us a note. Sales questions, support requests and partnership ideas all reach the right person, and we reply by email.</p>
          <h6 className="font-display uppercase mt-8 text-teal tracking-wider">Our office</h6><p className="copy">We’re a distributed team. The form is the fastest way to reach us.</p>
          <h3 className="mt-8 !text-[1.3rem] !text-[#222]">Interested in writing for the BookBot blog?</h3><p className="copy">Choose “Blog contribution” and tell us your idea.</p></div>
        <div className="bg-slate-soft p-8"><LeadForm topics={['Sales', 'Support', 'Partnerships', 'Blog contribution', 'Other']} cta="Send message" /></div>
      </div></section>
    </>
  );
}
