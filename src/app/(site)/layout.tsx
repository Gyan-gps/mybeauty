import { Chrome, Footer } from '@/components/Chrome';

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <>
    <Chrome />
    <main id="main">
      {children}
    </main>
    <Footer />
  </>;
}
