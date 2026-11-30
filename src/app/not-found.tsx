import Link from 'next/link';
import { Chrome, Footer } from '@/components/Chrome';

export default function NotFound() {
  return <>
    <Chrome />
    <main id="main">
      <div className="page-wrap empty-state">
        <div className="eyebrow">404 — A DIFFERENT KIND OF SHORT CUT</div>
        <h1>Let’s get you<br /><em>back on track.</em></h1>
        <Link className="button" href="/">Back to home ↗</Link>
      </div>
    </main>
    <Footer />
  </>;
}
