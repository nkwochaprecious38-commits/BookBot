import Header from '@/components/site/Header';
import Footer from '@/components/site/Footer';
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mk" id="top">
      <Header />
      <main>{children}</main>
      <Footer />
    </div>
  );
}
