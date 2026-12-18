// Klinikos puslapis: informacija, paslaugų sąrašas su filtrais ir veiksmai pagal rolę
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  MapPin, Clock, Phone, Pencil, Trash2, Plus, LayoutDashboard, CalendarPlus, Stethoscope, Timer, ArrowLeft, SearchX,
} from 'lucide-react';
import { http, qs } from '../api';
import { useAuth } from '../auth';
import { useToast } from '../components/Toast';
import Modal, { ConfirmModal } from '../components/Modal';
import Ticket from '../components/Ticket';
import { ClinicForm, ServiceForm, BookingForm } from '../forms/Forms';
import { Skeleton, Empty, Pagination, fmtPrice } from '../components/ui';
import { cityImage } from './Home';

export default function ClinicPage() {
  const { clinicId } = useParams();
  const { user, is } = useAuth();
  const notify = useToast();
  const navigate = useNavigate();

  const [clinic, setClinic] = useState(null);
  const [services, setServices] = useState(null);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({ specialization: '', maxPrice: '' });
  const [page, setPage] = useState(1);
  const [specs, setSpecs] = useState([]);
  const [patients, setPatients] = useState([]);
  const [modal, setModal] = useState(null); // { type, service? }
  const [booked, setBooked] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setClinic(null);
    setError(null);
    http.get(`/api/clinics/${clinicId}`).then(setClinic).catch(setError);
    // Specializacijų sąrašas filtrui
    http.get(`/api/clinics/${clinicId}/services?pageSize=100`)
      .then((r) => setSpecs([...new Set(r.data.map((s) => s.specialization))].sort()))
      .catch(() => {});
  }, [clinicId]);

  const loadServices = useCallback(() => {
    setServices(null);
    http.get(`/api/clinics/${clinicId}/services${qs({ ...filters, page, pageSize: 5 })}`)
      .then(setServices).catch(setError);
  }, [clinicId, filters, page]);
  useEffect(() => { loadServices(); }, [loadServices]);

  // Administratorius registruoja vizitą nurodytam pacientui
  useEffect(() => {
    if (is('ADMIN')) http.get('/api/users?role=PATIENT&pageSize=100').then((r) => setPatients(r.data)).catch(() => {});
  }, [is]);

  const close = () => setModal(null);
  const setFilter = (k) => (e) => { setPage(1); setFilters({ ...filters, [k]: e.target.value }); };

  function book(service) {
    if (!user) {
      notify('Prisijunkite, kad galėtumėte užsiregistruoti vizitui', 'error');
      navigate('/login', { state: { from: `/clinics/${clinicId}` } });
      return;
    }
    setModal({ type: 'book', service });
  }

  async function deleteClinic() {
    setBusy(true);
    try {
      await http.del(`/api/clinics/${clinic.id}`);
      notify(`Klinika „${clinic.name}“ ištrinta`);
      navigate('/');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  async function deleteService(s) {
    setBusy(true);
    try {
      await http.del(`/api/clinics/${clinic.id}/services/${s.id}`);
      notify(`Paslauga „${s.name}“ ištrinta`);
      close();
      loadServices();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  if (error && !clinic) {
    return (
      <div className="page">
        <Empty icon={SearchX} title={error.status === 404 ? 'Klinika nerasta' : 'Nepavyko įkelti klinikos'}>
          <p>{error.message}</p>
          <Link to="/" className="btn btn--primary">Į klinikų sąrašą</Link>
        </Empty>
      </div>
    );
  }
  if (!clinic) return <div className="page"><Skeleton rows={1} height={260} /><Skeleton rows={3} /></div>;

  const canEditService = (s) => is('ADMIN') || (is('DOCTOR') && s.doctorId === user.id);
  const canBook = !user || is('PATIENT', 'ADMIN');

  return (
    <div className="page">
      <Link to="/" className="back-link"><ArrowLeft size={18} aria-hidden />Visos klinikos</Link>

      <section className="clinic-hero">
        <img className="clinic-hero__img" src={cityImage(clinic.city)} alt={`${clinic.city} miesto iliustracija`} />
        <div className="clinic-hero__info">
          <h1>{clinic.name}</h1>
          <ul className="info-list">
            <li><MapPin size={18} aria-hidden />{clinic.address}, {clinic.city}</li>
            <li><Clock size={18} aria-hidden />{clinic.workingHours}</li>
            <li><Phone size={18} aria-hidden /><a href={`tel:${clinic.phone.replace(/\s/g, '')}`}>{clinic.phone}</a></li>
          </ul>
          <div className="button-row">
            {is('ADMIN', 'DOCTOR') && (
              <Link to={`/clinics/${clinic.id}/dashboard`} className="btn btn--ghost">
                <LayoutDashboard size={18} aria-hidden />Klinikos panelė
              </Link>
            )}
            {is('ADMIN') && (
              <>
                <button type="button" className="btn btn--ghost" onClick={() => setModal({ type: 'editClinic' })}>
                  <Pencil size={18} aria-hidden />Redaguoti
                </button>
                <button type="button" className="btn btn--ghost btn--danger-text" onClick={() => setModal({ type: 'deleteClinic' })}>
                  <Trash2 size={18} aria-hidden />Ištrinti
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      <div className="section-head">
        <h2>Paslaugos</h2>
        {is('ADMIN') && (
          <button type="button" className="btn btn--primary" onClick={() => setModal({ type: 'newService' })}>
            <Plus size={18} aria-hidden />Nauja paslauga
          </button>
        )}
      </div>

      <div className="filters">
        <select value={filters.specialization} onChange={setFilter('specialization')} aria-label="Specializacija">
          <option value="">Visos specializacijos</option>
          {specs.map((s) => <option key={s}>{s}</option>)}
        </select>
        <label className="range">
          <span>Kaina iki</span>
          <input type="range" min={0} max={100} step={5} value={filters.maxPrice || 100} onChange={setFilter('maxPrice')} />
          <output>{filters.maxPrice ? `${filters.maxPrice} €` : 'bet kokia'}</output>
        </label>
      </div>

      {!services && <Skeleton rows={3} height={110} />}
      {services && services.data.length === 0 && (
        <Empty icon={Stethoscope} title="Paslaugų nerasta"><p>Pakeiskite filtrus.</p></Empty>
      )}
      {services && services.data.length > 0 && (
        <ul className="service-list">
          {services.data.map((s) => (
            <li key={s.id} className="service">
              <div className="service__main">
                <h3>{s.name}</h3>
                <p className="service__spec">{s.specialization}</p>
                {s.description && <p className="service__desc">{s.description}</p>}
                <ul className="service__meta">
                  <li><Stethoscope size={16} aria-hidden />{s.doctor ? `gyd. ${s.doctor.firstName} ${s.doctor.lastName}` : 'Gydytojas nepriskirtas'}</li>
                  <li><Timer size={16} aria-hidden />{s.durationMinutes} min.</li>
                </ul>
              </div>
              <div className="service__side">
                <span className="service__price">{fmtPrice(s.price)}</span>
                {canBook && (
                  <button type="button" className="btn btn--primary" onClick={() => book(s)}>
                    <CalendarPlus size={18} aria-hidden />Registruotis
                  </button>
                )}
                <div className="button-row button-row--tight">
                  {canEditService(s) && (
                    <button type="button" className="icon-btn" onClick={() => setModal({ type: 'editService', service: s })} aria-label={`Redaguoti ${s.name}`} title="Redaguoti">
                      <Pencil size={18} />
                    </button>
                  )}
                  {is('ADMIN') && (
                    <button type="button" className="icon-btn icon-btn--danger" onClick={() => setModal({ type: 'deleteService', service: s })} aria-label={`Ištrinti ${s.name}`} title="Ištrinti">
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Pagination meta={services?.meta} onPage={setPage} />

      {/* ---------- Modaliniai langai ---------- */}
      <Modal open={modal?.type === 'editClinic'} title="Redaguoti kliniką" onClose={close}>
        <ClinicForm clinic={clinic} onCancel={close} onDone={(c) => { setClinic(c); close(); notify('Klinikos duomenys išsaugoti'); }} />
      </Modal>
      <ConfirmModal
        open={modal?.type === 'deleteClinic'}
        title="Ištrinti kliniką?"
        text={`Kartu bus ištrintos visos „${clinic.name}“ paslaugos ir jų vizitai. Šio veiksmo atšaukti negalima.`}
        onConfirm={deleteClinic}
        onClose={close}
        busy={busy}
      />
      <Modal open={modal?.type === 'newService'} title="Nauja paslauga" onClose={close} size="lg">
        <ServiceForm clinicId={clinic.id} onCancel={close} onDone={(s) => { close(); notify(`Paslauga „${s.name}“ sukurta`); loadServices(); }} />
      </Modal>
      <Modal open={modal?.type === 'editService'} title="Redaguoti paslaugą" onClose={close} size="lg">
        {modal?.service && (
          <ServiceForm clinicId={clinic.id} service={modal.service} onCancel={close} onDone={() => { close(); notify('Paslauga išsaugota'); loadServices(); }} />
        )}
      </Modal>
      <ConfirmModal
        open={modal?.type === 'deleteService'}
        title="Ištrinti paslaugą?"
        text={modal?.service ? `Paslauga „${modal.service.name}“ ir visi jos vizitai bus ištrinti.` : ''}
        onConfirm={() => deleteService(modal.service)}
        onClose={close}
        busy={busy}
      />
      <Modal open={modal?.type === 'book'} title="Registracija vizitui" onClose={close}>
        {modal?.service && (
          <BookingForm
            service={modal.service}
            patients={patients}
            onCancel={close}
            onDone={(a) => { close(); setBooked({ appointment: a, service: modal.service }); notify('Vizitas užregistruotas'); }}
          />
        )}
      </Modal>
      <Modal open={!!booked} title="Jūsų talonas" onClose={() => setBooked(null)}>
        {booked && (
          <>
            <Ticket appointment={booked.appointment} service={booked.service} clinic={clinic} stamped />
            <div className="form-actions">
              <button type="button" className="btn btn--ghost" onClick={() => setBooked(null)}>Uždaryti</button>
              <Link to="/appointments" className="btn btn--primary">Visi mano vizitai</Link>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
