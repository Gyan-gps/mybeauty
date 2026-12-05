'use client';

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
  const { data, setMessage } = useAdmin();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [localRows, setLocalRows] = useState<{ name: string; phone: string }[]>([]);

  if (!data) return null;

  const visitsByUser = data.appointments.reduce<Record<string, string[]>>((acc, a) => {
    if (!acc[a.userId]) acc[a.userId] = [];
    acc[a.userId].push(a.date);
    return acc;
  }, {});

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setLocalRows(rows => [...rows, { name: name.trim(), phone: phone.trim() }]);
    setName('');
    setPhone('');
    setOpen(false);
    setMessage('Customer added');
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
              <th>Last visit</th>
              <th>Total visits</th>
            </tr>
          </thead>
          <tbody>
            {data.users.map(u => {
              const visits = visitsByUser[u.id] || [];
              return <tr key={u.id}>
                <td><b>{u.name}</b></td>
                <td>{u.mobile}</td>
                <td>{visitLabel(u.createdAt, visits)}</td>
                <td>{visits.length}</td>
              </tr>;
            })}
            {localRows.map((row, i) => <tr key={`local-${i}`}>
              <td><b>{row.name}</b></td>
              <td>{row.phone}</td>
              <td>New customer</td>
              <td>0</td>
            </tr>)}
            {!data.users.length && !localRows.length && <tr>
              <td colSpan={4}><div className="sa-empty-note">Customers appear after their first booking.</div></td>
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
              <input required value={phone} onChange={e => setPhone(e.target.value)} />
            </div>
          </div>
          <div className="sa-modal-actions">
            <button type="button" className="sa-btn-light" onClick={() => setOpen(false)}>Cancel</button>
            <button className="sa-btn" type="submit">Add customer</button>
          </div>
        </form>
      </div>
    </div>}
  </>;
}
