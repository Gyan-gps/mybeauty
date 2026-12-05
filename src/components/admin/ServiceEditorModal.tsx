'use client';

import { useCallback } from 'react';
import type { Service } from '@/lib/types';
import { useAdmin } from './AdminDataProvider';
import { ServiceImagesField } from './ImageFields';
import { useModalFocus } from './useModalFocus';

export function ServiceEditorModal({
  service,
  onChange,
  onClose
}: {
  service: Service | null;
  onChange: (service: Service) => void;
  onClose: () => void;
}) {
  const { data, busy, error, action } = useAdmin();
  const close = useCallback(() => onClose(), [onClose]);
  useModalFocus(!!service, close, busy);

  if (!service || !data) return null;

  const categoryOptions = [...new Set([
    ...data.categories.map(c => c.name),
    ...(service.category ? [service.category] : [])
  ])];

  return <div className="modal-backdrop">
    <section className="modal panel" role="dialog" aria-modal="true" aria-labelledby="service-title">
      <div className="section-heading compact">
        <h2 id="service-title">Edit <em>service.</em></h2>
        <button aria-label="Close service editor" className="icon-button" onClick={onClose}>×</button>
      </div>
      <form
        className="editor-form"
        onSubmit={async e => {
          e.preventDefault();
          if (await action('admin/services', {
            ...service,
            images: service.images || []
          })) onClose();
        }}
      >
        <label>Name<input
          required
          value={service.name}
          onChange={e => onChange({ ...service, name: e.target.value })}
        /></label>
        <label>Category<select
          required
          value={service.category}
          onChange={e => onChange({ ...service, category: e.target.value })}
        >
          {categoryOptions.map(c => <option key={c} value={c}>{c}</option>)}
        </select></label>
        <label>Description<textarea
          value={service.description}
          onChange={e => onChange({ ...service, description: e.target.value })}
        /></label>
        <div className="two-fields">
          <label>Price (₹)<input
            type="number"
            min="0"
            required
            value={service.price}
            onChange={e => onChange({ ...service, price: Number(e.target.value) })}
          /></label>
          <label>Duration (minutes)<input
            type="number"
            min="15"
            max="480"
            step="15"
            required
            value={service.duration}
            onChange={e => onChange({ ...service, duration: Number(e.target.value) })}
          /></label>
        </div>
        <ServiceImagesField
          values={service.images || []}
          onChange={images => onChange({ ...service, images })}
        />
        <label className="consent"><input
          type="checkbox"
          checked={service.active}
          onChange={e => onChange({ ...service, active: e.target.checked })}
        />Available for booking</label>
        <p className="fine-print">Assign new services to at least one stylist before customers can book them.</p>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="button full" disabled={busy}>
          {busy ? 'Saving…' : 'Save service'}
        </button>
      </form>
    </section>
  </div>;
}
