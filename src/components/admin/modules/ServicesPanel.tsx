'use client';

import { useState } from 'react';
import { Plus, Settings2 } from 'lucide-react';
import { money } from '@/lib/booking';
import type { Service } from '@/lib/types';
import { useAdmin } from '../AdminDataProvider';
import { ServiceEditorModal } from '../ServiceEditorModal';
import { blankService } from '../types';

export function ServicesPanel() {
  const { data } = useAdmin();
  const [service, setService] = useState<Service | null>(null);

  if (!data) return null;

  return <>
    <div className="section-heading compact">
      <h3>Service menu</h3>
      <button
        className="button small"
        onClick={() => setService({ ...blankService, id: crypto.randomUUID() })}
      ><Plus size={16} /> Add service</button>
    </div>
    <div className="admin-card-grid">
      {data.services.map(s => <article className="panel" key={s.id}>
        <span className="eyebrow">{s.category}</span>
        <h3>{s.name}</h3>
        <p>{money(s.price)} · {s.duration} min</p>
        <span className={`status ${s.active ? 'confirmed' : 'cancelled'}`}>
          {s.active ? 'Active' : 'Hidden'}
        </span>
        <button className="text-link" onClick={() => setService(s)}>
          <Settings2 size={15} /> Edit service
        </button>
      </article>)}
    </div>
    <ServiceEditorModal
      service={service}
      onChange={setService}
      onClose={() => setService(null)}
    />
  </>;
}
