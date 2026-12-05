'use client';

import Link from 'next/link';
import { useState } from 'react';
import { localDate, money, timeLabel } from '@/lib/booking';
import type { Stylist } from '@/lib/types';
import { useAdmin } from '../AdminDataProvider';
import { StylistEditorModal } from '../StylistEditorModal';
import { PageHeading, StatusPill } from '../ui';

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function formatDate(value: Date | string) {
  return new Date(value).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

function workingDays(weekdays: number[]) {
  const ordered = [...weekdays].sort((a, b) => a - b);
  if (ordered.length === 7) return 'Every day';
  if (!ordered.length) return 'No working days';
  return ordered.map(d => DAY_LABELS[d]).join(', ');
}

export function StaffDetailPanel({ staffId }: { staffId: string }) {
  const { data } = useAdmin();
  const [editor, setEditor] = useState<Stylist | null>(null);

  if (!data) return null;

  const staff = data.stylists.find(s => s.id === staffId);
  if (!staff) {
    return <div className="sa-panel">
      <div className="sa-empty-note">
        Staff member not found.
        <div style={{ marginTop: 12 }}>
          <Link className="sa-btn-light" href="/admin/staff">Back to staff</Link>
        </div>
      </div>
    </div>;
  }

  const today = localDate();
  const appointments = data.appointments
    .filter(a => a.stylistId === staff.id)
    .sort((a, b) => b.date.localeCompare(a.date) || b.start - a.start);
  const upcoming = appointments.filter(a => a.status === 'confirmed' && a.date >= today);
  const todays = appointments.filter(a => a.date === today && a.status !== 'cancelled');
  const collected = appointments
    .filter(a => a.paymentStatus === 'paid' || a.status === 'completed')
    .reduce((sum, a) => sum + a.total, 0);
  const services = data.services.filter(s => staff.serviceIds.includes(s.id));

  return <>
    <PageHeading
      eyebrow="Staff profile"
      title={staff.name}
      description="Schedule, services and appointment history for this team member."
      action={<div className="sa-heading-actions">
        <Link className="sa-btn-light" href="/admin/staff">← All staff</Link>
        <button type="button" className="sa-btn" onClick={() => setEditor(staff)}>Edit staff</button>
      </div>}
    />

    <div className="sa-stats">
      <div className="sa-stat">
        <span>Today&apos;s bookings</span>
        <strong>{todays.length}</strong>
        <small>Appointments assigned today</small>
      </div>
      <div className="sa-stat">
        <span>Upcoming</span>
        <strong>{upcoming.length}</strong>
        <small>Confirmed future visits</small>
      </div>
      <div className="sa-stat">
        <span>Amount collected</span>
        <strong>{money(collected)}</strong>
        <small>Paid / completed bookings</small>
      </div>
    </div>

    <div className="sa-dashboard-grid">
      <div className="sa-panel">
        <div className="sa-panel-head">
          <div>
            <h2>Profile</h2>
            <p>Saved staff details</p>
          </div>
          <StatusPill status={staff.active ? 'Active' : 'Hidden'} />
        </div>
        <div className="sa-profile-grid">
          <div className="sa-profile-identity">
            {staff.image
              ? <img src={staff.image} alt="" className="sa-profile-avatar" />
              : <span className="sa-profile-avatar-fallback">{staff.name[0]}</span>}
            <div>
              <span className="sa-label">Full name</span>
              <b>{staff.name}</b>
            </div>
          </div>
          <div>
            <span className="sa-label">Role</span>
            <b>{staff.title || '—'}</b>
          </div>
          <div>
            <span className="sa-label">Phone number</span>
            <b>{staff.phone ? <a href={`tel:${staff.phone}`}>{staff.phone}</a> : '—'}</b>
          </div>
          <div>
            <span className="sa-label">Working hours</span>
            <b>{staff.start} – {staff.end}</b>
          </div>
          <div>
            <span className="sa-label">Working days</span>
            <b>{workingDays(staff.weekdays)}</b>
          </div>
          <div>
            <span className="sa-label">Joined</span>
            <b>{staff.joinedAt ? formatDate(`${staff.joinedAt}T12:00:00`) : staff.createdAt ? formatDate(staff.createdAt) : '—'}</b>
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
            <span className="sa-schedule-time">Services</span>
            <div>
              <b>{services.length} assigned</b>
              <small>{services.length ? services.map(s => s.name).join(', ') : 'No services linked yet'}</small>
            </div>
          </div>
          <div className="sa-schedule-row">
            <span className="sa-schedule-time">Breaks</span>
            <div>
              <b>{staff.breaks.length ? staff.breaks.map(b => `${b.start}–${b.end}`).join(', ') : 'None set'}</b>
              <small>Daily break windows</small>
            </div>
          </div>
          <div className="sa-schedule-row">
            <span className="sa-schedule-time">Next</span>
            <div>
              <b>{upcoming[0] ? `${upcoming[0].date} · ${timeLabel(upcoming[0].start)}` : 'None scheduled'}</b>
              <small>{upcoming[0] ? upcoming[0].customerName : 'No upcoming clients'}</small>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div className="sa-panel">
      <div className="sa-panel-head">
        <div>
          <h2>Appointment history</h2>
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
              <th>Customer</th>
              <th>Service</th>
              <th>Amount</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {appointments.length ? appointments.map(a => <tr key={a.id}>
              <td><b>{a.date === today ? 'Today' : a.date}</b></td>
              <td>{timeLabel(a.start)}</td>
              <td>
                <Link className="sa-table-link" href={`/admin/customers/${a.userId}`}>
                  <b>{a.customerName}</b>
                </Link>
              </td>
              <td>{a.services.map(s => s.name).join(', ')}</td>
              <td>{money(a.total)}</td>
              <td><StatusPill status={a.status} /></td>
            </tr>) : <tr>
              <td colSpan={6}><div className="sa-empty-note">No appointments for this staff member yet.</div></td>
            </tr>}
          </tbody>
        </table>
      </div>
    </div>

    <StylistEditorModal
      stylist={editor}
      onChange={setEditor}
      onClose={() => setEditor(null)}
    />
  </>;
}
