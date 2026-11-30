'use client';

import { useCallback } from 'react';
import { useAdmin } from './AdminDataProvider';
import { useModalFocus } from './useModalFocus';
import type { AppointmentAction } from './types';

export function AppointmentStatusModal({
  pending,
  onClose
}: {
  pending: AppointmentAction | null;
  onClose: () => void;
}) {
  const { busy, action } = useAdmin();
  const close = useCallback(() => onClose(), [onClose]);
  useModalFocus(!!pending, close, busy);

  if (!pending) return null;

  return <div className="modal-backdrop">
    <section className="modal panel" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
      <h2 id="confirm-title">Update <em>appointment?</em></h2>
      <p>
        {pending.status === 'completed'
          ? 'Mark this appointment completed and paid?'
          : pending.status === 'cancelled'
            ? 'Cancel this appointment and release the reserved time?'
            : 'Mark this appointment as a no-show?'}
      </p>
      <div className="form-actions">
        <button className="text-link" disabled={busy} onClick={onClose}>Keep current status</button>
        <button
          className="button"
          disabled={busy}
          onClick={async () => {
            if (await action('appointments', pending, 'PATCH')) onClose();
          }}
        >
          {busy ? 'Saving…' : 'Confirm'}
        </button>
      </div>
    </section>
  </div>;
}
