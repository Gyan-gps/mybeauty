'use client';

import { useMemo, useState } from 'react';
import { money, timeLabel } from '@/lib/booking';
import { useAdmin } from '../AdminDataProvider';
import { AppointmentCreateModal } from '../AppointmentCreateModal';
import { AppointmentStatusModal } from '../AppointmentStatusModal';
import type { AppointmentAction } from '../types';
import { PageHeading, StatusPill } from '../ui';

export function AppointmentsPanel() {
  const { data, busy, setMessage } = useAdmin();
  const [filter, setFilter] = useState('all');
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState<AppointmentAction | null>(null);

  const rows = useMemo(() => {
    if (!data) return [];
    return [...data.appointments]
      .sort((a, b) => b.date.localeCompare(a.date) || a.start - b.start)
      .filter(a => {
        if (filter === 'all') return true;
        if (filter === 'Pending') return a.status === 'confirmed' && a.paymentStatus === 'unpaid';
        return a.status.toLowerCase() === filter.toLowerCase();
      });
  }, [data, filter]);

  if (!data) return null;

  return <>
    <PageHeading
      eyebrow="Bookings"
      title="Appointments"
      description="Add and manage your salon appointments."
      action={<button type="button" className="sa-btn" onClick={() => setOpen(true)}>＋ New appointment</button>}
    />

    <div className="sa-panel">
      <div className="sa-panel-head">
        <h2>All appointments</h2>
        <select className="sa-btn-light" value={filter} onChange={e => setFilter(e.target.value)} aria-label="Filter appointments">
          <option value="all">All bookings</option>
          <option>Confirmed</option>
          <option>Pending</option>
          <option>Completed</option>
          <option>Cancelled</option>
        </select>
      </div>
      <div className="sa-table-wrap">
        <table className="sa-table">
          <thead>
            <tr>
              <th>Customer</th>
              <th>Service</th>
              <th>Staff</th>
              <th>Date</th>
              <th>Time</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.length ? rows.map(a => <tr key={a.id}>
              <td><b>{a.customerName}</b></td>
              <td>{a.services.map(s => s.name).join(', ')}</td>
              <td>{a.stylistName}</td>
              <td>{a.date}</td>
              <td>{timeLabel(a.start)}</td>
              <td>{money(a.total)}</td>
              <td><StatusPill status={a.status} /></td>
              <td>
                {a.status === 'confirmed' ? <div className="sa-table-actions">
                  <button type="button" disabled={busy} onClick={() => setPending({ id: a.id, status: 'completed', paymentStatus: 'paid' })}>Complete</button>
                  <button type="button" disabled={busy} onClick={() => setPending({ id: a.id, status: 'no-show' })}>No-show</button>
                  <button type="button" disabled={busy} onClick={() => setPending({ id: a.id, status: 'cancelled' })}>Cancel</button>
                </div> : '—'}
              </td>
            </tr>) : <tr><td colSpan={8}><div className="sa-empty-note">No appointments found.</div></td></tr>}
          </tbody>
        </table>
      </div>
    </div>

    <AppointmentCreateModal
      open={open}
      onClose={() => setOpen(false)}
      onSaved={() => setMessage('Appointment noted. Customers still book online for live slots.')}
    />
    <AppointmentStatusModal pending={pending} onClose={() => setPending(null)} />
  </>;
}
