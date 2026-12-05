'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { localDate, money } from '@/lib/booking';
import { useAdmin } from '../AdminDataProvider';
import { PageHeading } from '../ui';

type Expense = {
  id: string;
  name: string;
  category: string;
  amount: number;
  date: string;
};

const STORAGE_KEY = 'mybeauty.admin.expenses';
const categories = ['Products', 'Rent', 'Bills', 'Salary', 'Other'];

function loadExpenses(): Expense[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Expense[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function monthKey(date: string) {
  return date.slice(0, 7);
}

function dateLabel(d: string) {
  if (!d) return '—';
  return new Date(`${d}T00:00:00`).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

export function ExpensesPanel() {
  const { setMessage } = useAdmin();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    category: 'Products',
    amount: '',
    date: localDate()
  });

  useEffect(() => {
    setExpenses(loadExpenses());
  }, []);

  const persist = (next: Expense[]) => {
    setExpenses(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const thisMonth = monthKey(localDate());
  const monthly = useMemo(
    () => expenses.filter(e => monthKey(e.date) === thisMonth),
    [expenses, thisMonth]
  );
  const monthlyTotal = monthly.reduce((sum, e) => sum + e.amount, 0);
  const last = expenses[0];

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const amount = Number(form.amount);
    if (!form.name.trim() || !amount || amount < 1) return;
    persist([{
      id: crypto.randomUUID(),
      name: form.name.trim(),
      category: form.category,
      amount,
      date: form.date || localDate()
    }, ...expenses]);
    setForm({ name: '', category: 'Products', amount: '', date: localDate() });
    setOpen(false);
    setMessage('Expense recorded');
  };

  return <>
    <PageHeading
      eyebrow="Salon spending"
      title="Expenses"
      description="Record rent, product purchases, bills and other salon expenses."
      action={<button type="button" className="sa-btn" onClick={() => setOpen(true)}>＋ Add expense</button>}
    />

    <div className="sa-stats">
      <div className="sa-stat">
        <span>Expenses this month</span>
        <strong>{money(monthlyTotal)}</strong>
        <small>Total recorded expenses</small>
      </div>
      <div className="sa-stat">
        <span>Last expense</span>
        <strong>{last ? money(last.amount) : '—'}</strong>
        <small>{last?.name || 'Nothing recorded yet'}</small>
      </div>
      <div className="sa-stat">
        <span>Expense entries</span>
        <strong>{monthly.length}</strong>
        <small>This month</small>
      </div>
    </div>

    <div className="sa-panel">
      <div className="sa-panel-head">
        <h2>Expense history</h2>
      </div>
      <div className="sa-table-wrap">
        <table className="sa-table">
          <thead>
            <tr>
              <th>Expense</th>
              <th>Category</th>
              <th>Date</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            {expenses.length ? expenses.map(exp => <tr key={exp.id}>
              <td><b>{exp.name}</b></td>
              <td>{exp.category}</td>
              <td>{dateLabel(exp.date)}</td>
              <td>{money(exp.amount)}</td>
            </tr>) : <tr><td colSpan={4}><div className="sa-empty-note">No expenses recorded yet.</div></td></tr>}
          </tbody>
        </table>
      </div>
    </div>

    {open && <div className="sa-modal-bg" onClick={e => e.target === e.currentTarget && setOpen(false)}>
      <div className="sa-modal" role="dialog" aria-modal="true" aria-labelledby="expense-modal-title">
        <div className="sa-modal-top">
          <h2 id="expense-modal-title">Add expense</h2>
          <button type="button" className="sa-close" aria-label="Close" onClick={() => setOpen(false)}>×</button>
        </div>
        <form onSubmit={submit}>
          <div className="sa-form-grid" style={{ padding: 0 }}>
            <div className="sa-field full">
              <label>Expense name</label>
              <input
                required
                placeholder="e.g. Product purchase"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="sa-field">
              <label>Category</label>
              <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                {categories.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="sa-field">
              <label>Amount (₹)</label>
              <input
                type="number"
                min={1}
                required
                value={form.amount}
                onChange={e => setForm({ ...form, amount: e.target.value })}
              />
            </div>
            <div className="sa-field full">
              <label>Date</label>
              <input
                type="date"
                value={form.date}
                onChange={e => setForm({ ...form, date: e.target.value })}
              />
            </div>
          </div>
          <div className="sa-modal-actions">
            <button type="button" className="sa-btn-light" onClick={() => setOpen(false)}>Cancel</button>
            <button className="sa-btn" type="submit">Save expense</button>
          </div>
        </form>
      </div>
    </div>}
  </>;
}
