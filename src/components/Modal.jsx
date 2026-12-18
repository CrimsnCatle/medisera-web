// Modalinis langas kūrimo, redagavimo ir trynimo formoms.
// Naudojamas HTML <dialog> elementas: naršyklė pati užrakina foną, valdo fokusą ir Escape klavišą.
import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export default function Modal({ open, title, onClose, children, size = 'md' }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={`modal modal--${size}`}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
      aria-labelledby="modal-title"
    >
      {open && (
        <div className="modal__body">
          <header className="modal__head">
            <h2 id="modal-title">{title}</h2>
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Uždaryti">
              <X size={20} />
            </button>
          </header>
          {children}
        </div>
      )}
    </dialog>
  );
}

// Patvirtinimo langas trynimui
export function ConfirmModal({ open, title, text, confirmText = 'Ištrinti', onConfirm, onClose, busy }) {
  return (
    <Modal open={open} title={title} onClose={onClose} size="sm">
      <p className="modal__text">{text}</p>
      <div className="form-actions">
        <button type="button" className="btn btn--ghost" onClick={onClose}>Atšaukti</button>
        <button type="button" className="btn btn--danger" onClick={onConfirm} disabled={busy}>
          {busy ? 'Trinama…' : confirmText}
        </button>
      </div>
    </Modal>
  );
}
