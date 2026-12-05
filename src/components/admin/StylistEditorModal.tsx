'use client';

import { useCallback } from 'react';
import type { Stylist } from '@/lib/types';
import { useAdmin } from './AdminDataProvider';
import { StaffImageField } from './ImageFields';
import { useModalFocus } from './useModalFocus';

export function StylistEditorModal({
  stylist,
  onChange,
  onClose
}: {
  stylist: Stylist | null;
  onChange: (stylist: Stylist) => void;
  onClose: () => void;
}) {
  const { data, busy, error, action } = useAdmin();
  const close = useCallback(() => onClose(), [onClose]);
  useModalFocus(!!stylist, close, busy);

  if (!stylist || !data) return null;

  return <div className="modal-backdrop">
    <section className="modal panel" role="dialog" aria-modal="true" aria-labelledby="stylist-title">
      <div className="section-heading compact">
        <h2 id="stylist-title">Staff <em>schedule.</em></h2>
        <button aria-label="Close stylist editor" className="icon-button" onClick={onClose}>×</button>
      </div>
      <form
        className="editor-form"
        onSubmit={async e => {
          e.preventDefault();
          if (await action('admin/stylists', stylist)) onClose();
        }}
      >
        <label>Name<input
          required
          value={stylist.name}
          onChange={e => onChange({ ...stylist, name: e.target.value })}
        /></label>
        <label>Title<input
          value={stylist.title}
          onChange={e => onChange({ ...stylist, title: e.target.value })}
        /></label>
        <label>Phone<input
          value={stylist.phone || ''}
          onChange={e => onChange({ ...stylist, phone: e.target.value })}
        /></label>
        <label>Joining date<input
          type="date"
          value={stylist.joinedAt || ''}
          onChange={e => onChange({ ...stylist, joinedAt: e.target.value })}
        /></label>
        <StaffImageField
          value={stylist.image || ''}
          onChange={image => onChange({ ...stylist, image })}
        />
        <label className="consent"><input
          type="checkbox"
          checked={stylist.active}
          onChange={e => onChange({ ...stylist, active: e.target.checked })}
        />Active staff member</label>
        <h3>Services offered</h3>
        <div className="checkbox-grid">
          {data.services.map(s => <label className="consent" key={s.id}>
            <input
              type="checkbox"
              checked={stylist.serviceIds.includes(s.id)}
              onChange={e => onChange({
                ...stylist,
                serviceIds: e.target.checked
                  ? [...stylist.serviceIds, s.id]
                  : stylist.serviceIds.filter(id => id !== s.id)
              })}
            />
            {s.name}
          </label>)}
        </div>
        <h3>Working days</h3>
        <div className="weekday-options">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, i) => <button
            type="button"
            aria-pressed={stylist.weekdays.includes(i)}
            className={stylist.weekdays.includes(i) ? 'selected' : ''}
            key={day}
            onClick={() => onChange({
              ...stylist,
              weekdays: stylist.weekdays.includes(i)
                ? stylist.weekdays.filter(d => d !== i)
                : [...stylist.weekdays, i]
            })}
          >
            {day}
          </button>)}
        </div>
        <div className="two-fields">
          <label>Start (IST)<input
            type="time"
            required
            value={stylist.start}
            onChange={e => onChange({ ...stylist, start: e.target.value })}
          /></label>
          <label>End (IST)<input
            type="time"
            required
            value={stylist.end}
            onChange={e => onChange({ ...stylist, end: e.target.value })}
          /></label>
        </div>
        <h3>Breaks</h3>
        {stylist.breaks.map((b, i) => <div className="break-row" key={i}>
          <input
            type="time"
            aria-label={`Break ${i + 1} start`}
            required
            value={b.start}
            onChange={e => onChange({
              ...stylist,
              breaks: stylist.breaks.map((v, j) => i === j ? { ...v, start: e.target.value } : v)
            })}
          />
          <input
            type="time"
            aria-label={`Break ${i + 1} end`}
            required
            value={b.end}
            onChange={e => onChange({
              ...stylist,
              breaks: stylist.breaks.map((v, j) => i === j ? { ...v, end: e.target.value } : v)
            })}
          />
          <button
            type="button"
            className="icon-button"
            aria-label="Remove break"
            onClick={() => onChange({ ...stylist, breaks: stylist.breaks.filter((_, j) => i !== j) })}
          >×</button>
        </div>)}
        <button
          type="button"
          className="text-link"
          onClick={() => onChange({ ...stylist, breaks: [...stylist.breaks, { start: '15:00', end: '15:15' }] })}
        >+ Add break</button>
        <label>Days off (one date per line, YYYY-MM-DD)<textarea
          placeholder="2026-12-25"
          value={stylist.daysOff.join('\n')}
          onChange={e => onChange({ ...stylist, daysOff: e.target.value.split('\n') })}
          onBlur={() => onChange({ ...stylist, daysOff: stylist.daysOff.map(d => d.trim()).filter(Boolean) })}
        /></label>
        <p className="fine-print">Schedule changes affect new availability. Existing confirmed appointments remain reserved.</p>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="button full" disabled={busy}>
          {busy ? 'Saving…' : 'Save staff member'}
        </button>
      </form>
    </section>
  </div>;
}
