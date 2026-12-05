'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { localDate } from '@/lib/booking';
import { useAdmin } from '../AdminDataProvider';
import { PageHeading } from '../ui';

function visitLabel(createdAt: Date, dates: string[]) {
  const today = localDate();
  const latest = [...dates].sort().at(-1);
  if (latest === today) return 'Today';
  if (!latest) {
    return new Date(createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }
  return new Date(`${latest}T12:00:00`).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function CustomersPanel() {
  const { data, action, busy } = useAdmin();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  if (!data) return null;

  const visitsByUser = data.appointments.reduce<Record<string, string[]>>((acc, a) => {
    if (!acc[a.userId]) acc[a.userId] = [];
    acc[a.userId].push(a.date);
    return acc;
  }, {});

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!await action('admin/customers', {
      name: name.trim(),
      mobile: phone.trim(),
      email: email.trim().toLowerCase()
    })) return;
    setName('');
    setPhone('');
    setEmail('');
    setOpen(false);
  };

  return <>
    <PageHeading
      eyebrow="Your clients"
      title="Customers"
      description="Keep customer contact details and visit history in one place."
      action={<button type="button" className="sa-btn" onClick={() => setOpen(true)}>＋ Add customer</button>}
    />

    <div className="sa-panel">
      <div className="sa-panel-head">
        <h2>Customer list</h2>
        <span className="sa-pill purple">Customer directory</span>
      </div>
      <div className="sa-table-wrap">
        <table className="sa-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Phone number</th>
              <th>Email</th>
              <th>Last visit</th>
              <th>Total visits</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {data.users.length ? data.users.map(u => {
              const visits = visitsByUser[u.id] || [];
              return <tr key={u.id}>
                <td>
                  <Link className="sa-table-link" href={`/admin/customers/${u.id}`}>
                    <b>{u.name}</b>
                  </Link>
                </td>
                <td>{u.mobile}</td>
                <td>{u.email || '—'}</td>
                <td>{visitLabel(u.createdAt, visits)}</td>
                <td>{visits.length}</td>
                <td>
                  <Link className="sa-link-btn" href={`/admin/customers/${u.id}`}>View</Link>
                </td>
              </tr>;
            }) : <tr>
              <td colSpan={6}><div className="sa-empty-note">Customers appear after their first booking.</div></td>
            </tr>}
          </tbody>
        </table>
      </div>
    </div>

    {open && <div className="sa-modal-bg" onClick={e => e.target === e.currentTarget && setOpen(false)}>
      <div className="sa-modal" role="dialog" aria-modal="true" aria-labelledby="customer-modal-title">
        <div className="sa-modal-top">
          <h2 id="customer-modal-title">Add customer</h2>
          <button type="button" className="sa-close" aria-label="Close" onClick={() => setOpen(false)}>×</button>
        </div>
        <form onSubmit={submit}>
          <div className="sa-form-grid" style={{ padding: 0 }}>
            <div className="sa-field full">
              <label>Customer name</label>
              <input required value={name} onChange={e => setName(e.target.value)} />
            </div>
            <div className="sa-field full">
              <label>Phone number</label>
              <input required placeholder="+91 98765 43210" value={phone} onChange={e => setPhone(e.target.value)} />
            </div>
            <div className="sa-field full">
              <label>Email</label>
              <input
                type="email"
                required
                placeholder="customer@email.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>
          </div>
          <div className="sa-modal-actions">
            <button type="button" className="sa-btn-light" onClick={() => setOpen(false)}>Cancel</button>
            <button className="sa-btn" type="submit" disabled={busy}>
              {busy ? 'Saving…' : 'Add customer'}
            </button>
          </div>
        </form>
      </div>
    </div>}
  </>;
}
