// Smulkūs pakartotinai naudojami elementai
import { Navigate, useLocation } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useAuth } from '../auth';

export const STATUS = {
  PENDING: { label: 'Laukiamas', className: 'status--pending' },
  COMPLETED: { label: 'Įvykęs', className: 'status--completed' },
  CANCELLED: { label: 'Atšauktas', className: 'status--cancelled' },
};

export function StatusBadge({ status }) {
  const s = STATUS[status] || { label: status, className: '' };
  return <span className={`status ${s.className}`}>{s.label}</span>;
}

// Kraunami duomenys: pilki mirguliuojantys stačiakampiai vietoj turinio
export function Skeleton({ rows = 3, height = 120 }) {
  return (
    <div className="skeleton-list" aria-busy="true" aria-label="Kraunama">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="skeleton" style={{ height }} />
      ))}
    </div>
  );
}

export function Empty({ icon: Icon, title, children }) {
  return (
    <div className="empty">
      {Icon && <Icon size={36} aria-hidden />}
      <h3>{title}</h3>
      {children}
    </div>
  );
}

export function ErrorBox({ error }) {
  if (!error) return null;
  return <div className="error-box" role="alert">{error.message}</div>;
}

export function Pagination({ meta, onPage }) {
  if (!meta || meta.totalPages <= 1) return null;
  return (
    <nav className="pagination" aria-label="Puslapiai">
      <button type="button" className="btn btn--ghost btn--sm" disabled={meta.page <= 1} onClick={() => onPage(meta.page - 1)}>
        <ChevronLeft size={18} aria-hidden />Ankstesnis
      </button>
      <span>{meta.page} iš {meta.totalPages}</span>
      <button type="button" className="btn btn--ghost btn--sm" disabled={meta.page >= meta.totalPages} onClick={() => onPage(meta.page + 1)}>
        Kitas<ChevronRight size={18} aria-hidden />
      </button>
    </nav>
  );
}

// Puslapis tik prisijungusiems (ir, jei nurodyta, tik tam tikroms rolėms)
export function RequireAuth({ roles, children }) {
  const { user, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <div className="page"><Skeleton rows={2} /></div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (roles && !roles.includes(user.role)) {
    return (
      <div className="page">
        <Empty title="Šis puslapis jums neprieinamas">
          <p>Jūsų rolė neturi teisės matyti šio puslapio.</p>
        </Empty>
      </div>
    );
  }
  return children;
}

// Klaidos iš API laukų validacijos (422) -> { laukas: pranešimas }
export function fieldErrors(err) {
  const out = {};
  (err?.errors || []).forEach((e) => { if (e.field && !out[e.field]) out[e.field] = e.message; });
  return out;
}

export function Field({ label, error, children, hint }) {
  return (
    <label className={`field ${error ? 'field--error' : ''}`}>
      <span className="field__label">{label}</span>
      {children}
      {hint && !error && <span className="field__hint">{hint}</span>}
      {error && <span className="field__error">{error}</span>}
    </label>
  );
}

// Datos ir laiko formatavimas lietuviškai
const dateFmt = new Intl.DateTimeFormat('lt-LT', { dateStyle: 'long', timeZone: 'Europe/Vilnius' });
const timeFmt = new Intl.DateTimeFormat('lt-LT', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Vilnius' });
const weekdayFmt = new Intl.DateTimeFormat('lt-LT', { weekday: 'long', timeZone: 'Europe/Vilnius' });
export const fmtDate = (d) => dateFmt.format(new Date(d));
export const fmtTime = (d) => timeFmt.format(new Date(d));
export const fmtWeekday = (d) => weekdayFmt.format(new Date(d));
// Trumpi mėnesių pavadinimai (Intl lt-LT trumpą mėnesį grąžina skaičiumi)
const MONTHS = ['saus.', 'vas.', 'kov.', 'bal.', 'geg.', 'birž.', 'liep.', 'rugp.', 'rugs.', 'spal.', 'lapkr.', 'gruod.'];
const partsFmt = new Intl.DateTimeFormat('lt-LT', { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'Europe/Vilnius' });
export function dateParts(d) {
  const p = Object.fromEntries(partsFmt.formatToParts(new Date(d)).map((x) => [x.type, x.value]));
  return { day: Number(p.day), month: MONTHS[Number(p.month) - 1], year: Number(p.year) };
}
export const fmtShortDate = (d) => { const p = dateParts(d); return `${p.month} ${p.day} d.`; };
export const fmtPrice = (p) => `${Number(p).toFixed(2).replace('.', ',')} €`;

// <input type="datetime-local"> dirba su vietiniu laiku be zonos: "2027-01-15T09:00"
export function toLocalInput(date) {
  const d = new Date(date);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
export const fromLocalInput = (value) => new Date(value).toISOString();
