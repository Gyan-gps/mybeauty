'use client';

import { useState } from 'react';
import { CalendarDays, Clock3, Scissors, Users } from 'lucide-react';
import { localDate, money, timeLabel } from '@/lib/booking';
import { useAdmin } from '../AdminDataProvider';
import { AppointmentStatusModal } from '../AppointmentStatusModal';
import type { AppointmentAction } from '../types';

export function AppointmentsPanel() {
  const { data, busy } = useAdmin();
  const [date, setDate] = useState(localDate());
  const [pending, setPending] = useState<AppointmentAction | null>(null);

  if (!data) return null;

  const daily = data.appointments.filter(a => a.date === date);
  const confirmed = daily.filter(a => a.status === 'confirmed');

  return <>
    <div className="stat-grid">
      <div className="stat-card">
        <CalendarDays size={18} />
        <span>Appointments on {date}</span>
        <strong>{daily.length}</strong>
      </div>
      <div className="stat-card">
        <Clock3 size={18} />
        <span>Upcoming on this day</span>
        <strong>{confirmed.length}</strong>
      </div>
      <div className="stat-card">
        <Users size={18} />
        <span>Customers loaded</span>
        <strong>{data.users.length}</strong>
      </div>
      <div className="stat-card">
        <Scissors size={18} />
        <span>Active stylists</span>
        <strong>{data.stylists.filter(s => s.active).length}</strong>
      </div>
    </div>

    <div className="section-heading compact">
      <h3>Daily appointments</h3>
      <input
        type="date"
        aria-label="Appointment date"
        value={date}
        onChange={e => setDate(e.target.value)}
      />
    </div>

    {daily.length ? <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Time</th>
            <th>Customer</th>
            <th>Services</th>
            <th>Stylist</th>
            <th>Total</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {daily.map(a => <tr key={a.id}>
            <td>
              {timeLabel(a.start)}
              <small>{a.duration} min</small>
            </td>
            <td>{a.customerName}</td>
            <td>{a.services.map(s => s.name).join(', ')}</td>
            <td>{a.stylistName}</td>
            <td>
              {money(a.total)}
              <small>{a.paymentStatus}</small>
            </td>
            <td>
              <span className={`status ${a.status}`}>{a.status}</span>
            </td>
            <td>
              {a.status === 'confirmed' && <div className="table-actions">
                <button
                  disabled={busy}
                  onClick={() => setPending({ id: a.id, status: 'completed', paymentStatus: 'paid' })}
                >Complete & mark paid</button>
                <button disabled={busy} onClick={() => setPending({ id: a.id, status: 'no-show' })}>No-show</button>
                <button disabled={busy} onClick={() => setPending({ id: a.id, status: 'cancelled' })}>Cancel</button>
              </div>}
            </td>
          </tr>)}
        </tbody>
      </table>
    </div> : <div className="empty-state">
      <CalendarDays size={30} />
      <p>No appointments for this date.</p>
    </div>}

    <p className="fine-print">Dashboard loads up to the most recent 1,000 appointments. Completion also records payment as paid.</p>
    <AppointmentStatusModal pending={pending} onClose={() => setPending(null)} />
  </>;
}
