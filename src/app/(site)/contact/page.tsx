import Link from 'next/link';
import { pageMeta } from '@/lib/seo';
import { getSalonSettings } from '@/lib/db';
import { RichLines } from '@/lib/content';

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
  const visit = settings.visit;
  const directionsUrl = visit.mapUrl
    || (settings.address ? `https://maps.google.com/?q=${encodeURIComponent(settings.address)}` : '');

  return <div className="page-wrap prose-page">
    {visit.eyebrow ? <div className="eyebrow">{visit.eyebrow}</div> : null}
    <RichLines as="h1" text={visit.title} />
    <div className="contact-grid">
      <article className="panel">
        <h3>Find us</h3>
        {visit.locationName ? <p><strong>{visit.locationName}</strong></p> : null}
        <p>
          {settings.address || 'Our address will be added here before launch.'}
        </p>
        {directionsUrl ? <a
          className="text-link"
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
        >Get directions ↗</a> : null}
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
    {visit.mapEmbedUrl ? <div className="map-embed">
      <iframe
        title={`${settings.salonName} location map`}
        src={visit.mapEmbedUrl}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
    </div> : null}
    {visit.note ? <p>{visit.note}</p> : null}
    <Link className="button" href="/book">Find an available time ↗</Link>
  </div>;
}
