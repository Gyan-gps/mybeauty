'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { salon, SALON_NAME } from '@/lib/config';
import { useAdmin } from '../AdminDataProvider';
import { PageHeading } from '../ui';

type SalonSettings = {
  salonName: string;
  ownerName: string;
  phone: string;
  email: string;
  opening: string;
  closing: string;
  address: string;
};

const STORAGE_KEY = 'mybeauty.admin.settings';

const defaults: SalonSettings = {
  salonName: `${SALON_NAME} Salon`,
  ownerName: 'Alexandra Smith',
  phone: salon.phone || '98765 00000',
  email: salon.email || 'hello@mybeauty.in',
  opening: '09:00',
  closing: '20:00',
  address: salon.address || ''
};

function loadSettings(): SalonSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    return { ...defaults, ...JSON.parse(raw) as Partial<SalonSettings> };
  } catch {
    return defaults;
  }
}

export function SettingsPanel() {
  const { setMessage } = useAdmin();
  const [form, setForm] = useState<SalonSettings>(defaults);

  useEffect(() => {
    setForm(loadSettings());
  }, []);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
    setMessage('Salon details saved');
  };

  return <>
    <PageHeading
      eyebrow="Salon details"
      title="Salon settings"
      description="Update your salon’s basic information and opening hours."
      action={<button className="sa-btn" type="submit" form="salon-settings-form">Save changes</button>}
    />

    <div className="sa-panel">
      <div className="sa-panel-head">
        <h2>Basic information</h2>
      </div>
      <form id="salon-settings-form" className="sa-form-grid" onSubmit={onSubmit}>
        <div className="sa-field">
          <label>Salon name</label>
          <input value={form.salonName} onChange={e => setForm({ ...form, salonName: e.target.value })} />
        </div>
        <div className="sa-field">
          <label>Owner name</label>
          <input value={form.ownerName} onChange={e => setForm({ ...form, ownerName: e.target.value })} />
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
          <input type="time" value={form.opening} onChange={e => setForm({ ...form, opening: e.target.value })} />
        </div>
        <div className="sa-field">
          <label>Closing time</label>
          <input type="time" value={form.closing} onChange={e => setForm({ ...form, closing: e.target.value })} />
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
