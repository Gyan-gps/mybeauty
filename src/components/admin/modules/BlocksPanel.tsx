'use client';

import { useEffect, useState } from 'react';
import { localDate, timeLabel } from '@/lib/booking';
import { useAdmin } from '../AdminDataProvider';
import { PageHeading } from '../ui';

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

  const blocks = data.schedules.flatMap(s => s.reservations
    .filter(r => r.kind === 'block')
    .map(r => ({
      ...r,
      date: s.date,
      stylistId: s.stylistId,
      stylistName: data.stylists.find(st => st.id === s.stylistId)?.name || 'Staff'
    })));

  return <>
    <PageHeading
      eyebrow="Protect the calendar"
      title="Blocked times"
      description="Hold time for walk-ins, breaks, or anything that should stay off the book."
    />

    <div className="sa-panel">
      <div className="sa-panel-head">
        <h2>Block a slot</h2>
      </div>
      <form
        className="sa-form-grid"
        onSubmit={e => {
          e.preventDefault();
          action('admin/blocks', block);
        }}
      >
        <div className="sa-field full">
          <label>Staff member</label>
          <select
            value={block.stylistId}
            onChange={e => setBlock({ ...block, stylistId: e.target.value })}
            required
          >
            <option value="">Select staff</option>
            {data.stylists.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <div className="sa-field">
          <label>Date</label>
          <input
            type="date"
            min={localDate()}
            required
            value={block.date}
            onChange={e => setBlock({ ...block, date: e.target.value })}
          />
        </div>
        <div className="sa-field">
          <label>From</label>
          <input
            type="time"
            required
            value={block.start}
            onChange={e => setBlock({ ...block, start: e.target.value })}
          />
        </div>
        <div className="sa-field">
          <label>Until</label>
          <input
            type="time"
            required
            value={block.end}
            onChange={e => setBlock({ ...block, end: e.target.value })}
          />
        </div>
        <button className="sa-btn" disabled={busy} style={{ gridColumn: '1 / -1' }}>Block time</button>
      </form>
    </div>

    <div className="sa-panel">
      <div className="sa-panel-head">
        <h2>Current blocks</h2>
      </div>
      <div className="sa-table-wrap">
        <table className="sa-table">
          <thead>
            <tr>
              <th>Staff</th>
              <th>Date</th>
              <th>Time</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {blocks.length ? blocks.map(b => <tr key={b.id}>
              <td><b>{b.stylistName}</b></td>
              <td>{b.date}</td>
              <td>{timeLabel(b.start)} – {timeLabel(b.end)}</td>
              <td>
                <button
                  type="button"
                  className="sa-link-btn"
                  disabled={busy}
                  onClick={() => action('admin/blocks', { id: b.id, date: b.date, stylistId: b.stylistId }, 'DELETE')}
                >Remove</button>
              </td>
            </tr>) : <tr><td colSpan={4}><div className="sa-empty-note">No blocked times yet.</div></td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  </>;
}
