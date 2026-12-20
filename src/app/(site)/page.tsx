import { HomeHero, IconGrid, Statement, PhotoBand, ImageText, BlackBand, BlogCards, WhyWait, TeamArt, LoginArt } from '@/components/site/Sections';

export default function Home() {
  return (
    <>
      <HomeHero />
      <IconGrid />
      <Statement h="100% Happiness Guarantee" sub="Not happy? We’ll do everything we can to make it right." p="Spoiler alert: you won’t be unhappy. You’ll be thrilled you chose BookBot." />
      <PhotoBand />
      <ImageText h="Automation, purpose-built for accounting firms" p={['BookBot combines deterministic rules with AI to automate the most manual and time-consuming bookkeeping work, simplifying your workload and giving you back your most precious resource: time.']} side="left" color="#98a1b0"><LoginArt /></ImageText>
      <ImageText h="Fanatical support" p={['Yes, that’s what’s included when you choose BookBot. We’ve got your back every step of the way. Here’s some of what we make available based on your plan: self-guided onboarding, a searchable knowledge base, email support, plan-based priority support options, and a growing library of guides, templates and tools to help your firm grow.']} side="right" color="#20aac1"><div className="aspect-[570/320]"><TeamArt /></div></ImageText>
      <BlackBand h="We’ll put the power directly in your hands." sub="Because your firm should be able to use technology in a way that works for you." p="Autonomous when it should be. Collaborative when it needs to be. BookBot posts automatically only when confidence is high, and surfaces everything else for your review, with the reasoning attached." />
      <BlogCards />
      <WhyWait />
    </>
  );
}
