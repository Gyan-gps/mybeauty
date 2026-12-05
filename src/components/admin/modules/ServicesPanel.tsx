'use client';

import { useState, type FormEvent } from 'react';
import { money } from '@/lib/booking';
import { categories } from '@/lib/config';
import type { Service } from '@/lib/types';
import { useAdmin } from '../AdminDataProvider';
import { ServiceImagesField } from '../ImageFields';
import { ServiceEditorModal } from '../ServiceEditorModal';
import { blankService } from '../types';
import { PageHeading } from '../ui';

export function ServicesPanel() {
  const { data, action, busy } = useAdmin();
  const [open, setOpen] = useState(false);
  const [editor, setEditor] = useState<Service | null>(null);
  const [form, setForm] = useState<{
    name: string;
    category: string;
    duration: string;
    price: string;
    images: string[];
  }>({
    name: '',
    category: categories[0],
    duration: '30 min',
    price: '',
    images: []
  });

  if (!data) return null;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const duration = Number(String(form.duration).replace(/[^\d]/g, '')) || 30;
    const service: Service = {
      ...blankService,
      id: crypto.randomUUID(),
      name: form.name.trim(),
      category: form.category,
      duration,
      price: Number(form.price) || 0,
      images: form.images,
      createdAt: new Date(Date.now())
    };
    if (await action('admin/services', service)) {
      setOpen(false);
      setForm({ name: '', category: categories[0], duration: '30 min', price: '', images: [] });
    }
  };

  return <>
    <PageHeading
      eyebrow="What you offer"
      title="Services & Pricing"
      description="Add the services you provide and set their prices."
      action={<button type="button" className="sa-btn" onClick={() => setOpen(true)}>＋ Add service</button>}
    />

    <div className="sa-panel">
      <div className="sa-panel-head">
        <h2>Salon services</h2>
      </div>
      <div className="sa-table-wrap">
        <table className="sa-table">
          <thead>
            <tr>
              <th>Service name</th>
              <th>Category</th>
              <th>Duration</th>
              <th>Price</th>
              <th>Images</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {data.services.map(s => <tr key={s.id}>
              <td><b>{s.name}</b></td>
              <td>{s.category}</td>
              <td>{s.duration} min</td>
              <td>{money(s.price)}</td>
              <td>
                <div className="sa-thumb-row">
                  {(s.images || []).slice(0, 3).map((src, i) => <img key={i} src={src} alt="" className="sa-thumb" />)}
                  {(s.images?.length || 0) > 3 ? <span>+{(s.images?.length || 0) - 3}</span> : null}
                  {!s.images?.length ? '—' : null}
                </div>
              </td>
              <td>
                <button type="button" className="sa-link-btn" onClick={() => setEditor({ ...s, images: s.images || [] })}>Edit</button>
              </td>
            </tr>)}
          </tbody>
        </table>
      </div>
    </div>

    {open && <div className="sa-modal-bg" onClick={e => e.target === e.currentTarget && setOpen(false)}>
      <div className="sa-modal" role="dialog" aria-modal="true" aria-labelledby="service-modal-title">
        <div className="sa-modal-top">
          <h2 id="service-modal-title">Add service</h2>
          <button type="button" className="sa-close" aria-label="Close" onClick={() => setOpen(false)}>×</button>
        </div>
        <form onSubmit={submit}>
          <div className="sa-form-grid" style={{ padding: 0 }}>
            <div className="sa-field full">
              <label>Service name</label>
              <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="sa-field">
              <label>Category</label>
              <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                {categories.map(c => <option key={c}>{c}</option>)}
                <option>Other</option>
              </select>
            </div>
            <div className="sa-field">
              <label>Duration</label>
              <input
                placeholder="e.g. 30 min"
                value={form.duration}
                onChange={e => setForm({ ...form, duration: e.target.value })}
              />
            </div>
            <div className="sa-field full">
              <label>Price (₹)</label>
              <input
                type="number"
                min={0}
                required
                value={form.price}
                onChange={e => setForm({ ...form, price: e.target.value })}
              />
            </div>
            <ServiceImagesField
              values={form.images}
              onChange={images => setForm({ ...form, images })}
            />
          </div>
          <div className="sa-modal-actions">
            <button type="button" className="sa-btn-light" onClick={() => setOpen(false)}>Cancel</button>
            <button className="sa-btn" type="submit" disabled={busy}>Add service</button>
          </div>
        </form>
      </div>
    </div>}

    <ServiceEditorModal
      service={editor}
      onChange={setEditor}
      onClose={() => setEditor(null)}
    />
  </>;
}
