// Naudotojų administravimas: sąrašas su filtru pagal rolę ir rolės keitimas (tik ADMIN)
import { useCallback, useEffect, useState } from 'react';
import { UserCog, Users } from 'lucide-react';
import { http, qs } from '../api';
import { useAuth, ROLE_NAMES } from '../auth';
import { useToast } from '../components/Toast';
import Modal from '../components/Modal';
import { Skeleton, Empty, ErrorBox, Pagination, Field } from '../components/ui';

export default function UsersPage() {
  const { user: me } = useAuth();
  const notify = useToast();
  const [role, setRole] = useState('');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(null);
  const [newRole, setNewRole] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setResult(null);
    http.get(`/api/users${qs({ role, page, pageSize: 8 })}`).then(setResult).catch(setError);
  }, [role, page]);
  useEffect(() => { load(); }, [load]);

  async function saveRole(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await http.put(`/api/users/${editing.id}/role`, { role: newRole });
      notify(`${editing.firstName} ${editing.lastName} dabar – ${ROLE_NAMES[newRole].toLowerCase()}`);
      setEditing(null);
      load();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page">
      <div className="section-head">
        <h1>Naudotojai</h1>
        <select value={role} onChange={(e) => { setPage(1); setRole(e.target.value); }} aria-label="Rolė">
          <option value="">Visos rolės</option>
          {Object.entries(ROLE_NAMES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>

      <ErrorBox error={error} />
      {!result && !error && <Skeleton rows={4} height={56} />}
      {result && result.data.length === 0 && <Empty icon={Users} title="Naudotojų nerasta" />}
      {result && result.data.length > 0 && (
        <div className="panel panel--flush">
          <table className="table table--responsive">
            <thead>
              <tr><th>Vardas, pavardė</th><th>El. paštas</th><th>Rolė</th><th><span className="sr-only">Veiksmai</span></th></tr>
            </thead>
            <tbody>
              {result.data.map((u) => (
                <tr key={u.id}>
                  <td data-label="Vardas">{u.firstName} {u.lastName}</td>
                  <td data-label="El. paštas">{u.email}</td>
                  <td data-label="Rolė"><span className={`role role--${u.role.toLowerCase()}`}>{ROLE_NAMES[u.role]}</span></td>
                  <td className="num">
                    {u.id !== me.id && (
                      <button type="button" className="btn btn--ghost btn--sm" onClick={() => { setEditing(u); setNewRole(u.role); }}>
                        <UserCog size={16} aria-hidden />Keisti rolę
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination meta={result?.meta} onPage={setPage} />

      <Modal open={!!editing} title="Keisti rolę" onClose={() => setEditing(null)} size="sm">
        {editing && (
          <form className="form" onSubmit={saveRole}>
            <p className="muted">{editing.firstName} {editing.lastName}, {editing.email}. Pakeitus rolę naudotojui reikės prisijungti iš naujo.</p>
            <Field label="Rolė">
              <select value={newRole} onChange={(e) => setNewRole(e.target.value)}>
                {Object.entries(ROLE_NAMES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </Field>
            <div className="form-actions">
              <button type="button" className="btn btn--ghost" onClick={() => setEditing(null)}>Atšaukti</button>
              <button className="btn btn--primary" disabled={busy || newRole === editing.role}>Išsaugoti</button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
