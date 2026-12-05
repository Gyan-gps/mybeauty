'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useAdmin } from '../AdminDataProvider';
import { PageHeading } from '../ui';

export function SettingsPanel() {
  const { data, action, busy } = useAdmin();
  const [form, setForm] = useState({
    salonName: '',
    ownerName: '',
    phone: '',
    email: '',
    opening: '09:00',
    closing: '20:00',
    address: ''
  });

  useEffect(() => {
    if (!data?.settings) return;
    setForm({
      salonName: data.settings.salonName,
      ownerName: data.settings.ownerName,
      phone: data.settings.phone,
      email: data.settings.email,
      opening: data.settings.opening,
      closing: data.settings.closing,
      address: data.settings.address
    });
  }, [data?.settings]);

  if (!data) return null;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await action('admin/settings', form);
  };

  return <>
    <PageHeading
      eyebrow="Salon details"
      title="Salon settings"
      description="These details appear on the public Visit us page and booking site."
      action={<button className="sa-btn" type="submit" form="salon-settings-form" disabled={busy}>
        {busy ? 'Saving…' : 'Save changes'}
      </button>}
    />

    <div className="sa-panel">
      <div className="sa-panel-head">
        <h2>Basic information</h2>
      </div>
      <form id="salon-settings-form" className="sa-form-grid" onSubmit={onSubmit}>
        <div className="sa-field">
          <label>Salon name</label>
          <input value={form.salonName} onChange={e => setForm({ ...form, salonName: e.target.value })} required />
        </div>
        <div className="sa-field">
          <label>Owner name</label>
          <input value={form.ownerName} onChange={e => setForm({ ...form, ownerName: e.target.value })} required />
        </div>
        <div className="sa-field">
          <label>Phone number</label>
          <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
        </div>
        <div className="sa-field">
          <label>Email address</label>
          <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
        </div>
        <div className="sa-field">
          <label>Opening time</label>
          <input type="time" value={form.opening} onChange={e => setForm({ ...form, opening: e.target.value })} required />
        </div>
        <div className="sa-field">
          <label>Closing time</label>
          <input type="time" value={form.closing} onChange={e => setForm({ ...form, closing: e.target.value })} required />
        </div>
        <div className="sa-field full">
          <label>Salon address</label>
          <textarea
            rows={2}
            placeholder="Enter salon address"
            value={form.address}
            onChange={e => setForm({ ...form, address: e.target.value })}
          />
        </div>
      </form>
    </div>
  </>;
}
