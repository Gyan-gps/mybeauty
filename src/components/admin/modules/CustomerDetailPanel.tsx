'use client';

import Link from 'next/link';
import { localDate, money, timeLabel } from '@/lib/booking';
import { useAdmin } from '../AdminDataProvider';
import { PageHeading, StatusPill } from '../ui';

function formatJoined(value: Date | string) {
  return new Date(value).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

export function CustomerDetailPanel({ userId }: { userId: string }) {
  const { data } = useAdmin();
  if (!data) return null;

  const user = data.users.find(u => u.id === userId);
  if (!user) {
    return <div className="sa-panel">
      <div className="sa-empty-note">
        Customer not found.
        <div style={{ marginTop: 12 }}>
          <Link className="sa-btn-light" href="/admin/customers">Back to customers</Link>
        </div>
      </div>
    </div>;
  }

  const today = localDate();
  const appointments = data.appointments
    .filter(a => a.userId === user.id)
    .sort((a, b) => b.date.localeCompare(a.date) || b.start - a.start);
  const completed = appointments.filter(a => a.status === 'completed' || a.status === 'confirmed');
  const spent = appointments
    .filter(a => a.paymentStatus === 'paid' || a.status === 'completed')
    .reduce((sum, a) => sum + a.total, 0);
  const last = appointments[0];
  const upcoming = appointments.filter(a => a.status === 'confirmed' && a.date >= today);

  return <>
    <PageHeading
      eyebrow="Customer profile"
      title={user.name}
      description="Contact details, visits and booking history for this client."
      action={<Link className="sa-btn-light" href="/admin/customers">← All customers</Link>}
    />

    <div className="sa-stats">
      <div className="sa-stat">
        <span>Total visits</span>
        <strong>{appointments.length}</strong>
        <small>All bookings on record</small>
      </div>
      <div className="sa-stat">
        <span>Upcoming</span>
        <strong>{upcoming.length}</strong>
        <small>Confirmed future visits</small>
      </div>
      <div className="sa-stat">
        <span>Amount collected</span>
        <strong>{money(spent)}</strong>
        <small>Paid / completed bookings</small>
      </div>
    </div>

    <div className="sa-dashboard-grid">
      <div className="sa-panel">
        <div className="sa-panel-head">
          <div>
            <h2>Profile</h2>
            <p>Saved customer details</p>
          </div>
          <StatusPill status={user.emailVerified ? 'Active' : 'Pending'} />
        </div>
        <div className="sa-profile-grid">
          <div>
            <span className="sa-label">Full name</span>
            <b>{user.name}</b>
          </div>
          <div>
            <span className="sa-label">Phone number</span>
            <b><a href={`tel:${user.mobile}`}>{user.mobile}</a></b>
          </div>
          <div>
            <span className="sa-label">Email</span>
            <b>{user.email ? <a href={`mailto:${user.email}`}>{user.email}</a> : '—'}</b>
          </div>
          <div>
            <span className="sa-label">Email status</span>
            <b>{user.emailVerified ? 'Verified' : 'Not verified'}</b>
          </div>
          <div>
            <span className="sa-label">Joined</span>
            <b>{formatJoined(user.createdAt)}</b>
          </div>
          <div>
            <span className="sa-label">Last visit</span>
            <b>{last ? (last.date === today ? 'Today' : formatJoined(`${last.date}T12:00:00`)) : 'No visits yet'}</b>
          </div>
        </div>
      </div>

      <div className="sa-panel">
        <div className="sa-panel-head">
          <div>
            <h2>Quick summary</h2>
            <p>At a glance</p>
          </div>
        </div>
        <div className="sa-schedule">
          <div className="sa-schedule-row">
            <span className="sa-schedule-time">Visits</span>
            <div>
              <b>{appointments.length} total</b>
              <small>{completed.length} confirmed or completed</small>
            </div>
          </div>
          <div className="sa-schedule-row">
            <span className="sa-schedule-time">Next</span>
            <div>
              <b>{upcoming[0] ? `${upcoming[0].date} · ${timeLabel(upcoming[0].start)}` : 'None scheduled'}</b>
              <small>{upcoming[0] ? upcoming[0].services.map(s => s.name).join(', ') : 'Book from appointments'}</small>
            </div>
          </div>
          <div className="sa-schedule-row">
            <span className="sa-schedule-time">Spend</span>
            <div>
              <b>{money(spent)}</b>
              <small>Lifetime marked paid or completed</small>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div className="sa-panel">
      <div className="sa-panel-head">
        <div>
          <h2>Visit history</h2>
          <p>{appointments.length} appointments</p>
        </div>
        <Link className="sa-btn-light" href="/admin/appointments">All appointments</Link>
      </div>
      <div className="sa-table-wrap">
        <table className="sa-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Time</th>
              <th>Service</th>
              <th>Staff</th>
              <th>Amount</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {appointments.length ? appointments.map(a => <tr key={a.id}>
              <td><b>{a.date === today ? 'Today' : a.date}</b></td>
              <td>{timeLabel(a.start)}</td>
              <td>{a.services.map(s => s.name).join(', ')}</td>
              <td>{a.stylistName}</td>
              <td>{money(a.total)}</td>
              <td><StatusPill status={a.status} /></td>
            </tr>) : <tr>
              <td colSpan={6}><div className="sa-empty-note">No appointments for this customer yet.</div></td>
            </tr>}
          </tbody>
        </table>
      </div>
    </div>
  </>;
}
