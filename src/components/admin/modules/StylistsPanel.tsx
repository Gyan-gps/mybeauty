'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import type { Stylist } from '@/lib/types';
import { useAdmin } from '../AdminDataProvider';
import { StylistEditorModal } from '../StylistEditorModal';
import { blankStylist } from '../types';

export function StylistsPanel() {
  const { data } = useAdmin();
  const [stylist, setStylist] = useState<Stylist | null>(null);

  if (!data) return null;

  return <>
    <div className="section-heading compact">
      <h3>Team & availability</h3>
      <button
        className="button small"
        onClick={() => setStylist({
          ...blankStylist,
          id: crypto.randomUUID(),
          serviceIds: data.services.filter(s => s.active).map(s => s.id)
        })}
      ><Plus size={16} /> Add stylist</button>
    </div>
    <p className="muted">Customers see the stylist picker only when more than one stylist is active. Each stylist has an independent schedule.</p>
    <div className="admin-card-grid">
      {data.stylists.map(s => <article className="panel" key={s.id}>
        <span className="avatar">{s.name[0]}</span>
        <h3>{s.name}</h3>
        <p>{s.title}</p>
        <p>{s.start} – {s.end} IST</p>
        <span className={`status ${s.active ? 'confirmed' : 'cancelled'}`}>
          {s.active ? 'Active' : 'Hidden'}
        </span>
        <button className="text-link" onClick={() => setStylist(s)}>Edit schedule ↗</button>
      </article>)}
    </div>
    <StylistEditorModal
      stylist={stylist}
      onChange={setStylist}
      onClose={() => setStylist(null)}
    />
  </>;
}
