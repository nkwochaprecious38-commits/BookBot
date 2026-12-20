import type { Metadata } from 'next';
import { TitleBar } from '@/components/site/PageBits';
import AmortTool from '@/components/site/AmortTool';
export const metadata: Metadata = { title: 'Loan & Depreciation Schedule Calculator' };
export default function Page() {
  return (<><TitleBar kicker="Free tool" h="Loan & depreciation schedule calculator" sub="Exact-cent schedules with the same engine that powers JE Automation." /><div className="wrap py-14 max-w-[1000px]"><AmortTool /></div></>);
}
