import { pageMeta } from '@/lib/seo';
import Link from 'next/link';
import { getSalonSettings } from '@/lib/db';
import { RichLines, RichParagraphs } from '@/lib/content';

export const metadata = pageMeta('Our story', 'Meet the thinking behind our salon: thoughtful care, personal attention and time for yourself.', '/about');
export const dynamic = 'force-dynamic';

export default async function About() {
  const settings = await getSalonSettings();
  const story = settings.story;

  return <div className="page-wrap prose-page">
    {story.aboutEyebrow ? <div className="eyebrow">{story.aboutEyebrow}</div> : null}
    <RichLines as="h1" text={story.aboutTitle} />
    {story.aboutImage ? <img
      className="wide-photo"
      src={story.aboutImage}
      alt={`${settings.salonName} salon`}
    /> : null}
    {story.aboutHeading ? <RichLines as="h2" text={story.aboutHeading} /> : null}
    <RichParagraphs text={story.aboutBody} />
    <Link className="button" href="/book">Make time for yourself ↗</Link>
  </div>;
}
