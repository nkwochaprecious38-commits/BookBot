import type { Metadata } from 'next';
import { TitleBar, Cta } from '@/components/site/PageBits';
import KbSearch from '@/components/site/KbSearch';
export const metadata: Metadata = { title: 'Knowledge Base & Help Center' };
export default function Knowledge() {
  return (<><TitleBar kicker="Help center" h="Knowledge base" sub="Answers to the questions we hear most." /><div className="wrap max-w-[1000px] py-14"><KbSearch /></div><Cta h="Still stuck?" p="Our team is happy to help." href="/contact" label="Contact support" /></>);
}
