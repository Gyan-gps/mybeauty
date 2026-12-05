'use client';

import Link from 'next/link';
import { useState } from 'react';
import { localDate, money, timeLabel } from '@/lib/booking';
import { useAdmin } from '../AdminDataProvider';
import { PageHeading, StatusPill } from '../ui';
import { AppointmentCreateModal } from '../AppointmentCreateModal';

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function todayLabel() {
  return new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

export function DashboardPanel() {
  const { data, setMessage } = useAdmin();
  const [open, setOpen] = useState(false);
  if (!data) return null;

  const today = localDate();
  const todays = data.appointments
    .filter(a => a.date === today)
    .sort((a, b) => a.start - b.start);
  const collection = todays
    .filter(a => a.paymentStatus === 'paid' || a.status === 'completed')
    .reduce((sum, a) => sum + a.total, 0);
  const activeStaff = data.stylists.filter(s => s.active).length;
  const recent = [...data.appointments]
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
    .slice(0, 5);

  return <>
    <PageHeading
      eyebrow={todayLabel()}
      title={`${greeting()}!`}
      description="Here is a quick look at your salon today."
      action={<button type="button" className="sa-btn" onClick={() => setOpen(true)}>＋ New appointment</button>}
    />

    <div className="sa-stats">
      <div className="sa-stat">
        <span>Today&apos;s appointments</span>
        <strong>{todays.length}</strong>
        <small>Bookings scheduled for today</small>
      </div>
      <div className="sa-stat">
        <span>Today&apos;s collection</span>
        <strong>{money(collection)}</strong>
        <small>Payments received today</small>
      </div>
      <div className="sa-stat">
        <span>Active staff</span>
        <strong>{activeStaff}</strong>
        <small>Team members in your salon</small>
      </div>
    </div>

    <div className="sa-dashboard-grid">
      <div className="sa-panel">
        <div className="sa-panel-head">
          <div>
            <h2>Today&apos;s appointments</h2>
            <p>See who is coming in today</p>
          </div>
          <Link className="sa-btn-light" href="/admin/appointments">View all</Link>
        </div>
        <div className="sa-schedule">
          {todays.length ? todays.map(a => <div className="sa-schedule-row" key={a.id}>
            <span className="sa-schedule-time">{timeLabel(a.start)}</span>
            <div>
              <b>{a.customerName}</b>
              <small>{a.services.map(s => s.name).join(', ')} · With {a.stylistName}</small>
            </div>
            <StatusPill status={a.status} />
          </div>) : <div className="sa-empty-note">No appointments scheduled for today.</div>}
        </div>
      </div>

      <div className="sa-panel">
        <div className="sa-panel-head">
          <div>
            <h2>Quick actions</h2>
            <p>Common tasks</p>
          </div>
        </div>
        <div className="sa-quick-links">
          <button type="button" className="sa-quick-link" onClick={() => setOpen(true)}>
            <span>＋</span><b>New booking</b><small>Add appointment</small>
          </button>
          <Link className="sa-quick-link" href="/admin/customers">
            <span>♙</span><b>Customers</b><small>View customers</small>
          </Link>
          <Link className="sa-quick-link" href="/admin/staff">
            <span>♧</span><b>Add staff</b><small>Manage your team</small>
          </Link>
          <Link className="sa-quick-link" href="/admin/services">
            <span>✂</span><b>Services</b><small>Update prices</small>
          </Link>
        </div>
      </div>
    </div>

    <div className="sa-panel">
      <div className="sa-panel-head">
        <div>
          <h2>Recent bookings</h2>
          <p>Your latest appointments</p>
        </div>
        <Link className="sa-btn-light" href="/admin/appointments">All appointments</Link>
      </div>
      <div className="sa-table-wrap">
        <table className="sa-table">
          <thead>
            <tr>
              <th>Customer</th>
              <th>Service</th>
              <th>Staff</th>
              <th>Time</th>
              <th>Amount</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {recent.length ? recent.map(a => <tr key={a.id}>
              <td><b>{a.customerName}</b></td>
              <td>{a.services.map(s => s.name).join(', ')}</td>
              <td>{a.stylistName}</td>
              <td>{a.date === today ? timeLabel(a.start) : a.date}</td>
              <td>{money(a.total)}</td>
              <td><StatusPill status={a.status} /></td>
            </tr>) : <tr><td colSpan={6}><div className="sa-empty-note">No bookings yet.</div></td></tr>}
          </tbody>
        </table>
      </div>
    </div>

    <AppointmentCreateModal
      open={open}
      onClose={() => setOpen(false)}
      onSaved={() => setMessage('Appointment noted. Customers still book online for live slots.')}
    />
  </>;
}
