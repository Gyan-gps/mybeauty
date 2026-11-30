'use client';

import { Chrome, Footer } from '@/components/Chrome';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <>
    <Chrome />
    <main id="main">
      <div className="page-wrap empty-state">
        <h1>A little <em>interruption.</em></h1>
        <p>We couldn’t load this page. Please try again.</p>
        <button className="button" onClick={reset}>Try again</button>
      </div>
    </main>
    <Footer />
  </>;
}
