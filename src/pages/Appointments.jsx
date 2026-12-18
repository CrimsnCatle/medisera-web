// "Mano vizitai": pacientui – jo vizitai, gydytojui – jo paslaugų vizitai, administratoriui – visi.
// Duomenys iš GET /api/appointments (serveris pats apriboja pagal rolę žetone).
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarX2, Pencil, Trash2, ClipboardPen } from 'lucide-react';
import { http, qs } from '../api';
import { useAuth } from '../auth';
import { useToast } from '../components/Toast';
import Modal, { ConfirmModal } from '../components/Modal';
import Ticket from '../components/Ticket';
import { AppointmentForm } from '../forms/Forms';
import { Skeleton, Empty, ErrorBox, Pagination, STATUS } from '../components/ui';

const TABS = [['', 'Visi'], ...Object.entries(STATUS).map(([k, v]) => [k, v.label])];

export default function Appointments() {
  const { user, is } = useAuth();
  const notify = useToast();
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setResult(null);
    setError(null);
    http.get(`/api/appointments${qs({ status, page, pageSize: 6 })}`).then(setResult).catch(setError);
  }, [status, page]);
  useEffect(() => { load(); }, [load]);

  async function remove() {
    setBusy(true);
    try {
      await http.del(deleting._links.delete.href);
      notify('Vizitas ištrintas');
      setDeleting(null);
      load();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  const title = { PATIENT: 'Mano vizitai', DOCTOR: 'Mano pacientų vizitai', ADMIN: 'Visi vizitai' }[user.role];
  const canEdit = (a) => !is('PATIENT') || a.status === 'PENDING';
  const canDelete = is('PATIENT', 'ADMIN');

  return (
    <div className="page">
      <div className="section-head">
        <h1>{title}</h1>
        {is('PATIENT') && <Link to="/" className="btn btn--primary">Registruotis naujam vizitui</Link>}
      </div>

      <div className="tabs" role="radiogroup" aria-label="Filtras pagal būseną">
        {TABS.map(([value, label]) => (
          <label key={value || 'all'} className={`tab ${status === value ? 'tab--active' : ''}`}>
            <input type="radio" name="status-filter" value={value} checked={status === value} onChange={() => { setPage(1); setStatus(value); }} />
            {label}
          </label>
        ))}
      </div>

      <ErrorBox error={error} />
      {!result && !error && <Skeleton rows={3} height={150} />}
      {result && result.data.length === 0 && (
        <Empty icon={CalendarX2} title="Vizitų nėra">
          {is('PATIENT') ? <p>Pasirinkite kliniką ir paslaugą, kad užsiregistruotumėte.</p> : <p>Pagal pasirinktą filtrą vizitų nerasta.</p>}
        </Empty>
      )}
      {result && result.data.length > 0 && (
        <div className="ticket-list">
          {result.data.map((a) => (
            <Ticket key={a.id} appointment={a} showPatient={!is('PATIENT')}>
              {canEdit(a) && (
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => setEditing(a)}>
                  {is('DOCTOR') ? <><ClipboardPen size={16} aria-hidden />Pildyti vizitą</> : <><Pencil size={16} aria-hidden />Keisti</>}
                </button>
              )}
              {canDelete && (
                <button type="button" className="btn btn--ghost btn--sm btn--danger-text" onClick={() => setDeleting(a)}>
                  <Trash2 size={16} aria-hidden />Ištrinti
                </button>
              )}
            </Ticket>
          ))}
        </div>
      )}
      <Pagination meta={result?.meta} onPage={setPage} />

      <Modal open={!!editing} title={editing ? `Vizitas: ${editing.service.name}` : ''} onClose={() => setEditing(null)}>
        {editing && (
          <AppointmentForm
            appointment={editing}
            onCancel={() => setEditing(null)}
            onDone={() => { setEditing(null); notify('Vizitas atnaujintas'); load(); }}
          />
        )}
      </Modal>
      <ConfirmModal
        open={!!deleting}
        title="Ištrinti vizitą?"
        text="Vizitas bus pašalintas visam laikui. Jei norite tik atšaukti, pasirinkite „Keisti“ ir būseną „Atšauktas“."
        onConfirm={remove}
        onClose={() => setDeleting(null)}
        busy={busy}
      />
    </div>
  );
}
