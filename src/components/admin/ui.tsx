'use client';

export function StatusPill({ status }: { status: string }) {
  const key = status.toLowerCase();
  const tone = key === 'confirmed' || key === 'completed' || key === 'active' || key === 'paid'
    ? 'green'
    : key === 'pending' || key === 'unpaid'
      ? 'orange'
      : key === 'owner'
        ? 'purple'
        : 'red';
  return <span className={`sa-pill ${tone}`}>{status}</span>;
}

export function PageHeading({
  eyebrow,
  title,
  description,
  action
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return <div className="sa-heading">
    <div>
      <div className="sa-eyebrow">{eyebrow}</div>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
    {action}
  </div>;
}
