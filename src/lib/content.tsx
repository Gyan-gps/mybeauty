import type { ReactNode } from 'react';

/** Render admin copy with newlines and *emphasis* markers. */
export function RichLines({
  text,
  as: Tag = 'span'
}: {
  text: string;
  as?: 'span' | 'h1' | 'h2' | 'h3' | 'p';
}) {
  const lines = text.split(/\n+/).map(line => line.trim()).filter(Boolean);
  const nodes: ReactNode[] = [];

  lines.forEach((line, i) => {
    if (i) nodes.push(<br key={`br-${i}`} />);
    nodes.push(<span key={`line-${i}`}>{emphasize(line)}</span>);
  });

  return <Tag>{nodes}</Tag>;
}

export function RichParagraphs({ text }: { text: string }) {
  return text
    .split(/\n\s*\n/)
    .map(block => block.trim())
    .filter(Boolean)
    .map((block, i) => <p key={i}>{emphasize(block.replace(/\n/g, ' '))}</p>);
}

function emphasize(value: string) {
  const parts = value.split(/(\*[^*]+\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return <em key={i}>{part.slice(1, -1)}</em>;
    }
    return <span key={i}>{part}</span>;
  });
}
