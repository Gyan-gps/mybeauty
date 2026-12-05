'use client';

import { useState, type FormEvent } from 'react';
import type { Stylist } from '@/lib/types';
import { useAdmin } from '../AdminDataProvider';
import { StylistEditorModal } from '../StylistEditorModal';
import { blankStylist } from '../types';
import { PageHeading, StatusPill } from '../ui';

export function StylistsPanel() {
  const { data, action, busy, setMessage } = useAdmin();
  const [open, setOpen] = useState(false);
  const [editor, setEditor] = useState<Stylist | null>(null);
  const [form, setForm] = useState({ name: '', role: '', phone: '', joining: '' });

  if (!data) return null;

  const active = data.stylists.filter(s => s.active).length;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const stylist: Stylist = {
      ...blankStylist,
      id: crypto.randomUUID(),
      name: form.name.trim(),
      title: form.role.trim() || 'Staff',
      serviceIds: data.services.filter(s => s.active).map(s => s.id)
    };
    if (await action('admin/stylists', stylist)) {
      setOpen(false);
      setForm({ name: '', role: '', phone: '', joining: '' });
      setMessage('Staff member added');
    }
  };

  return <>
    <PageHeading
      eyebrow="Your team"
      title="Staff"
      description="Add employees and assign them to customer appointments."
      action={<button type="button" className="sa-btn" onClick={() => setOpen(true)}>＋ Add staff member</button>}
    />

    <div className="sa-stats">
      <div className="sa-stat">
        <span>Total staff members</span>
        <strong>{data.stylists.length}</strong>
        <small>Including salon owner</small>
      </div>
      <div className="sa-stat">
        <span>Working today</span>
        <strong>{active}</strong>
        <small>Available team members</small>
      </div>
      <div className="sa-stat">
        <span>Salon owner</span>
        <strong>1</strong>
        <small>Full access</small>
      </div>
    </div>

    <div className="sa-panel">
      <div className="sa-panel-head">
        <h2>Your team members</h2>
      </div>
      <div className="sa-table-wrap">
        <table className="sa-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Role</th>
              <th>Hours</th>
              <th>Services</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {data.stylists.map(s => <tr key={s.id}>
              <td><b>{s.name}</b></td>
              <td>{s.title}</td>
              <td>{s.start} – {s.end}</td>
              <td>{s.serviceIds.length}</td>
              <td><StatusPill status={s.active ? 'Active' : 'Hidden'} /></td>
              <td>
                <button type="button" className="sa-link-btn" onClick={() => setEditor(s)}>Edit</button>
              </td>
            </tr>)}
          </tbody>
        </table>
      </div>
    </div>

    {open && <div className="sa-modal-bg" onClick={e => e.target === e.currentTarget && setOpen(false)}>
      <div className="sa-modal" role="dialog" aria-modal="true" aria-labelledby="staff-modal-title">
        <div className="sa-modal-top">
          <h2 id="staff-modal-title">Add staff member</h2>
          <button type="button" className="sa-close" aria-label="Close" onClick={() => setOpen(false)}>×</button>
        </div>
        <form onSubmit={submit}>
          <div className="sa-form-grid" style={{ padding: 0 }}>
            <div className="sa-field full">
              <label>Employee name</label>
              <input
                required
                placeholder="Enter full name"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="sa-field">
              <label>Role / Speciality</label>
              <input
                required
                placeholder="e.g. Hair stylist"
                value={form.role}
                onChange={e => setForm({ ...form, role: e.target.value })}
              />
            </div>
            <div className="sa-field">
              <label>Phone number</label>
              <input
                placeholder="Mobile number"
                value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div className="sa-field full">
              <label>Joining date</label>
              <input
                type="date"
                value={form.joining}
                onChange={e => setForm({ ...form, joining: e.target.value })}
              />
            </div>
          </div>
          <div className="sa-modal-actions">
            <button type="button" className="sa-btn-light" onClick={() => setOpen(false)}>Cancel</button>
            <button className="sa-btn" type="submit" disabled={busy}>Add staff member</button>
          </div>
        </form>
      </div>
    </div>}

    <StylistEditorModal
      stylist={editor}
      onChange={setEditor}
      onClose={() => setEditor(null)}
    />
  </>;
}
