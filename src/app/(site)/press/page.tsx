import Image from 'next/image';
import type { Metadata } from 'next';
import { TitleBar } from '@/components/site/PageBits';
export const metadata: Metadata = { title: 'Press Kit' };
const COLORS = [['Navy', '#101d3d'], ['Teal', '#00a4bd'], ['Mint', '#01bda5'], ['Slate', '#33475b'], ['Mist', '#f2f5f8']];
export default function Press() {
  return (<><TitleBar kicker="Press" h="Press kit" sub="Logos, colors and a short boilerplate for covering BookBot." />
    <div className="wrap max-w-[1000px] py-14 space-y-14">
      <section><h2 className="!text-[2rem]">About BookBot</h2><p className="copy mt-3">BookBot is an AI-powered bookkeeping automation platform built for accounting firms. It brings account tracking, transaction categorization, bank reconciliation, ledger review, journal-entry schedules, documents, tasks and a firm-wide close tracker into one workspace.</p></section>
      <section><h2 className="!text-[2rem]">Logos</h2><div className="mt-5 grid gap-6 sm:grid-cols-2"><div className="border p-10 grid place-items-center bg-white"><Image src="/logo.png" alt="BookBot logo" width={260} height={87} /></div><div className="border p-10 grid place-items-center bg-[#33475b]"><Image src="/logo-white.png" alt="BookBot logo, white" width={260} height={87} /></div></div><div className="mt-4 space-x-6 font-bold text-teal"><a href="/logo.png" download>Download full color</a><a href="/logo-white.png" download>Download white</a></div></section>
      <section><h2 className="!text-[2rem]">Brand colors</h2><div className="mt-5 grid grid-cols-2 sm:grid-cols-5 gap-4">{COLORS.map(([n, c]) => <div key={c}><div className="h-20 border" style={{ background: c }} /><p className="mt-2 font-display">{n}</p><p className="text-[15px] font-ui">{c}</p></div>)}</div></section>
    </div></>);
}
