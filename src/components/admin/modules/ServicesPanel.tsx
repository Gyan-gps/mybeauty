'use client';

import { useState, type FormEvent } from 'react';
import { money } from '@/lib/booking';
import type { Service } from '@/lib/types';
import { useAdmin } from '../AdminDataProvider';
import { ServiceImagesField } from '../ImageFields';
import { ServiceEditorModal } from '../ServiceEditorModal';
import { blankService } from '../types';
import { PageHeading } from '../ui';

export function ServicesPanel() {
  const { data, action, busy } = useAdmin();
  const [tab, setTab] = useState<'services' | 'categories'>('services');
  const [open, setOpen] = useState(false);
  const [editor, setEditor] = useState<Service | null>(null);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [categoryName, setCategoryName] = useState('');
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '',
    category: '',
    duration: '30 min',
    price: '',
    images: [] as string[]
  });

  if (!data) return null;

  const categoryOptions = data.categories.map(c => c.name);
  const defaultCategory = categoryOptions[0] || '';

  const openAddService = () => {
    setForm({
      name: '',
      category: defaultCategory,
      duration: '30 min',
      price: '',
      images: []
    });
    setOpen(true);
  };

  const submitService = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.category) return;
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
      setForm({ name: '', category: defaultCategory, duration: '30 min', price: '', images: [] });
    }
  };

  const openAddCategory = () => {
    setEditingCategoryId(null);
    setCategoryName('');
    setCategoryOpen(true);
  };

  const openEditCategory = (id: string, name: string) => {
    setEditingCategoryId(id);
    setCategoryName(name);
    setCategoryOpen(true);
  };

  const submitCategory = async (e: FormEvent) => {
    e.preventDefault();
    const name = categoryName.trim();
    if (!name) return;
    if (await action('admin/categories', {
      id: editingCategoryId || crypto.randomUUID(),
      name
    })) {
      setCategoryOpen(false);
      setCategoryName('');
      setEditingCategoryId(null);
    }
  };

  const removeCategory = async (id: string) => {
    await action('admin/categories', { id }, 'DELETE');
  };

  const serviceCount = (name: string) => data.services.filter(s => s.category === name).length;

  return <>
    <PageHeading
      eyebrow="What you offer"
      title="Services & Pricing"
      description="Manage categories, add services, and set their prices."
      action={tab === 'services'
        ? <button type="button" className="sa-btn" onClick={openAddService} disabled={!categoryOptions.length}>＋ Add service</button>
        : <button type="button" className="sa-btn" onClick={openAddCategory}>＋ Add category</button>}
    />

    <div className="sa-tabs" role="tablist" aria-label="Services sections">
      <button
        type="button"
        role="tab"
        aria-selected={tab === 'services'}
        className={`sa-tab${tab === 'services' ? ' is-active' : ''}`}
        onClick={() => setTab('services')}
      >
        Services
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={tab === 'categories'}
        className={`sa-tab${tab === 'categories' ? ' is-active' : ''}`}
        onClick={() => setTab('categories')}
      >
        Categories
      </button>
    </div>

    {tab === 'services' ? <div className="sa-panel">
      <div className="sa-panel-head">
        <h2>Salon services</h2>
        <span className="sa-pill purple">{data.services.length} listed</span>
      </div>
      {!categoryOptions.length ? <div className="sa-empty-note">
        Add a category first, then create services under it.
      </div> : <div className="sa-table-wrap">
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
            {data.services.length ? data.services.map(s => <tr key={s.id}>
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
            </tr>) : <tr>
              <td colSpan={6}><div className="sa-empty-note">No services yet. Add your first service.</div></td>
            </tr>}
          </tbody>
        </table>
      </div>}
    </div> : <div className="sa-panel">
      <div className="sa-panel-head">
        <h2>Service categories</h2>
        <span className="sa-pill purple">{data.categories.length} groups</span>
      </div>
      <div className="sa-table-wrap">
        <table className="sa-table">
          <thead>
            <tr>
              <th>Category</th>
              <th>Services</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {data.categories.length ? data.categories.map(c => <tr key={c.id}>
              <td><b>{c.name}</b></td>
              <td>{serviceCount(c.name)}</td>
              <td>
                <div className="sa-table-actions">
                  <button type="button" className="sa-link-btn" onClick={() => openEditCategory(c.id, c.name)}>Edit</button>
                  <button
                    type="button"
                    className="sa-link-btn"
                    disabled={busy || serviceCount(c.name) > 0}
                    onClick={() => removeCategory(c.id)}
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>) : <tr>
              <td colSpan={3}><div className="sa-empty-note">No categories yet. Add Hair, Facial, or your own groups.</div></td>
            </tr>}
          </tbody>
        </table>
      </div>
    </div>}

    {open && <div className="sa-modal-bg" onClick={e => e.target === e.currentTarget && setOpen(false)}>
      <div className="sa-modal" role="dialog" aria-modal="true" aria-labelledby="service-modal-title">
        <div className="sa-modal-top">
          <h2 id="service-modal-title">Add service</h2>
          <button type="button" className="sa-close" aria-label="Close" onClick={() => setOpen(false)}>×</button>
        </div>
        <form onSubmit={submitService}>
          <div className="sa-form-grid" style={{ padding: 0 }}>
            <div className="sa-field full">
              <label>Service name</label>
              <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="sa-field">
              <label>Category</label>
              <select
                required
                value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value })}
              >
                {!form.category ? <option value="">Select category</option> : null}
                {categoryOptions.map(c => <option key={c} value={c}>{c}</option>)}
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
            <button className="sa-btn" type="submit" disabled={busy || !categoryOptions.length}>Add service</button>
          </div>
        </form>
      </div>
    </div>}

    {categoryOpen && <div className="sa-modal-bg" onClick={e => e.target === e.currentTarget && setCategoryOpen(false)}>
      <div className="sa-modal" role="dialog" aria-modal="true" aria-labelledby="category-modal-title">
        <div className="sa-modal-top">
          <h2 id="category-modal-title">{editingCategoryId ? 'Edit category' : 'Add category'}</h2>
          <button type="button" className="sa-close" aria-label="Close" onClick={() => setCategoryOpen(false)}>×</button>
        </div>
        <form onSubmit={submitCategory}>
          <div className="sa-form-grid" style={{ padding: 0 }}>
            <div className="sa-field full">
              <label>Category name</label>
              <input
                required
                placeholder="e.g. Hair, Nail care"
                value={categoryName}
                onChange={e => setCategoryName(e.target.value)}
              />
            </div>
          </div>
          <div className="sa-modal-actions">
            <button type="button" className="sa-btn-light" onClick={() => setCategoryOpen(false)}>Cancel</button>
            <button className="sa-btn" type="submit" disabled={busy}>
              {editingCategoryId ? 'Save category' : 'Add category'}
            </button>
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
