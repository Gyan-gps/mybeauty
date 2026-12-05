import Link from 'next/link';
import { pageMeta } from '@/lib/seo';
import { getSalonSettings } from '@/lib/db';

export const metadata = pageMeta('Visit us', 'Plan your salon visit and book a convenient appointment online.', '/contact');
export const dynamic = 'force-dynamic';

function hourLabel(value: string) {
  return new Date(`2000-01-01T${value}:00`).toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit'
  });
}

export default async function Contact() {
  const settings = await getSalonSettings();

  return <div className="page-wrap prose-page">
    <div className="eyebrow">WE’LL SAVE YOU A SEAT</div>
    <h1>Your next<br /><em>good hair day.</em></h1>
    <div className="contact-grid">
      <article className="panel">
        <h3>Find us</h3>
        <p>
          {settings.address || 'Our address will be added here before launch.'}
        </p>
        {settings.address && <a
          className="text-link"
          href={`https://maps.google.com/?q=${encodeURIComponent(settings.address)}`}
          target="_blank"
          rel="noopener noreferrer"
        >Get directions ↗</a>}
      </article>
      <article className="panel">
        <h3>Get in touch</h3>
        <p><strong>{settings.salonName}</strong></p>
        {settings.phone ? <a href={`tel:${settings.phone}`}>
          {settings.phone}
        </a> : <p>Contact details coming soon.</p>}
        {settings.email && <p>
          <a href={`mailto:${settings.email}`}>
            {settings.email}
          </a>
        </p>}
        <p className="muted">Open {hourLabel(settings.opening)} – {hourLabel(settings.closing)}</p>
      </article>
    </div>
    <p>Our booking calendar shows current availability, including stylist breaks and days off.</p>
    <Link className="button" href="/book">Find an available time ↗</Link>
  </div>;
}
