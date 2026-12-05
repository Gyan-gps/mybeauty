'use client';

import { useState, type FormEvent } from 'react';
import { localDate } from '@/lib/booking';
import { useAdmin } from './AdminDataProvider';

export function AppointmentCreateModal({
  open,
  onClose
}: {
  open: boolean;
  onClose: () => void;
  onSaved?: () => void;
}) {
  const { data, action, busy } = useAdmin();
  const [form, setForm] = useState({
    customerName: '',
    mobile: '',
    serviceId: '',
    stylistId: '',
    date: localDate(),
    time: ''
  });

  if (!open || !data) return null;

  const services = data.services.filter(s => s.active);
  const staff = data.stylists.filter(s => s.active);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const ok = await action('admin/appointments', {
      customerName: form.customerName.trim(),
      mobile: form.mobile.trim(),
      serviceId: form.serviceId,
      stylistId: form.stylistId,
      date: form.date,
      time: form.time
    });
    if (!ok) return;
    setForm({
      customerName: '',
      mobile: '',
      serviceId: '',
      stylistId: '',
      date: localDate(),
      time: ''
    });
    onClose();
  };

  return <div className="sa-modal-bg" onClick={e => e.target === e.currentTarget && onClose()}>
    <div className="sa-modal" role="dialog" aria-modal="true" aria-labelledby="appointment-modal-title">
      <div className="sa-modal-top">
        <h2 id="appointment-modal-title">New appointment</h2>
        <button type="button" className="sa-close" aria-label="Close" onClick={onClose}>×</button>
      </div>
      <form onSubmit={submit}>
        <div className="sa-form-grid" style={{ padding: 0 }}>
          <div className="sa-field full">
            <label>Customer name</label>
            <input
              required
              placeholder="Enter customer name"
              value={form.customerName}
              onChange={e => setForm({ ...form, customerName: e.target.value })}
            />
          </div>
          <div className="sa-field full">
            <label>Phone number</label>
            <input
              required
              placeholder="+91 98765 43210"
              value={form.mobile}
              onChange={e => setForm({ ...form, mobile: e.target.value })}
            />
          </div>
          <div className="sa-field">
            <label>Service</label>
            <select
              required
              value={form.serviceId}
              onChange={e => setForm({ ...form, serviceId: e.target.value })}
            >
              <option value="">Select service</option>
              {services.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div className="sa-field">
            <label>Staff member</label>
            <select
              required
              value={form.stylistId}
              onChange={e => setForm({ ...form, stylistId: e.target.value })}
            >
              <option value="">Select staff</option>
              {staff.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div className="sa-field">
            <label>Date</label>
            <input
              type="date"
              required
              value={form.date}
              onChange={e => setForm({ ...form, date: e.target.value })}
            />
          </div>
          <div className="sa-field">
            <label>Time</label>
            <input
              type="time"
              required
              value={form.time}
              onChange={e => setForm({ ...form, time: e.target.value })}
            />
          </div>
        </div>
        <div className="sa-modal-actions">
          <button type="button" className="sa-btn-light" onClick={onClose}>Cancel</button>
          <button className="sa-btn" type="submit" disabled={busy}>
            {busy ? 'Saving…' : 'Save appointment'}
          </button>
        </div>
      </form>
    </div>
  </div>;
}
