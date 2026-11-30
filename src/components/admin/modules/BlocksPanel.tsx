'use client';

import { useEffect, useState } from 'react';
import { localDate, timeLabel } from '@/lib/booking';
import { useAdmin } from '../AdminDataProvider';

export function BlocksPanel() {
  const { data, busy, action } = useAdmin();
  const [block, setBlock] = useState({
    stylistId: '',
    date: localDate(),
    start: '10:00',
    end: '11:00'
  });

  useEffect(() => {
    if (!data) return;
    setBlock(b => ({ ...b, stylistId: b.stylistId || data.stylists[0]?.id || '' }));
  }, [data]);

  if (!data) return null;

  return <>
    <h3>Keep some time free</h3>
    <p className="muted">Block a meeting, a walk-in, or a little extra breathing room.</p>
    <form
      className="panel block-form"
      onSubmit={e => {
        e.preventDefault();
        action('admin/blocks', block);
      }}
    >
      <label>Stylist<select
        value={block.stylistId}
        onChange={e => setBlock({ ...block, stylistId: e.target.value })}
        required
      >
        <option value="">Select stylist</option>
        {data.stylists.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
      </select></label>
      <label>Date<input
        type="date"
        min={localDate()}
        required
        value={block.date}
        onChange={e => setBlock({ ...block, date: e.target.value })}
      /></label>
      <label>From<input
        type="time"
        required
        value={block.start}
        onChange={e => setBlock({ ...block, start: e.target.value })}
      /></label>
      <label>Until<input
        type="time"
        required
        value={block.end}
        onChange={e => setBlock({ ...block, end: e.target.value })}
      /></label>
      <button className="button" disabled={busy}>Block time</button>
    </form>
    <div className="admin-card-grid">
      {data.schedules.flatMap(s => s.reservations.filter(r => r.kind === 'block').map(r => <article className="panel" key={r.id}>
        <h3>{data.stylists.find(st => st.id === s.stylistId)?.name}</h3>
        <p>{s.date} · {timeLabel(r.start)} – {timeLabel(r.end)}</p>
        <button
          className="text-link"
          disabled={busy}
          onClick={() => action('admin/blocks', { id: r.id, date: s.date, stylistId: s.stylistId }, 'DELETE')}
        >Remove block</button>
      </article>))}
    </div>
  </>;
}
