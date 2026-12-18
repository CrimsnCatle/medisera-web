// Formos, rodomos modaliniuose languose. Kiekviena forma pati siunčia užklausą į API
// ir 422 klaidas parodo prie atitinkamų laukų.
import { useEffect, useState } from 'react';
import { http } from '../api';
import { useAuth } from '../auth';
import { Field, fieldErrors, toLocalInput, fromLocalInput, STATUS } from '../components/ui';

function useSubmit(onDone) {
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  async function run(fn) {
    setBusy(true);
    setErrors({});
    setError(null);
    try {
      const result = await fn();
      onDone(result);
    } catch (err) {
      const fields = err.status === 422 ? fieldErrors(err) : {};
      setErrors(fields);
      setError(Object.keys(fields).length ? 'Patikrinkite pažymėtus laukus' : (err.errors[0]?.message || err.message));
    } finally {
      setBusy(false);
    }
  }
  return { errors, error, busy, run };
}

function Actions({ busy, onCancel, label }) {
  return (
    <div className="form-actions">
      <button type="button" className="btn btn--ghost" onClick={onCancel}>Atšaukti</button>
      <button className="btn btn--primary" disabled={busy}>{busy ? 'Saugoma…' : label}</button>
    </div>
  );
}

// ---------------- Klinika ----------------
const CITIES = ['Kaunas', 'Vilnius', 'Klaipėda', 'Šiauliai', 'Panevėžys'];

export function ClinicForm({ clinic, onDone, onCancel }) {
  const [form, setForm] = useState({
    name: clinic?.name ?? '',
    address: clinic?.address ?? '',
    city: clinic?.city ?? 'Kaunas',
    phone: clinic?.phone ?? '',
    workingHours: clinic?.workingHours ?? 'I–V 8:00–18:00',
  });
  const { errors, error, busy, run } = useSubmit(onDone);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  function submit(e) {
    e.preventDefault();
    run(() => (clinic ? http.put(`/api/clinics/${clinic.id}`, form) : http.post('/api/clinics', form)));
  }

  return (
    <form className="form" onSubmit={submit} noValidate>
      {error && <div className="error-box" role="alert">{error}</div>}
      <Field label="Pavadinimas" error={errors.name}>
        <input value={form.name} onChange={set('name')} placeholder="Medisera Šiaulių klinika" required />
      </Field>
      <div className="form-row">
        <Field label="Miestas" error={errors.city}>
          <select value={form.city} onChange={set('city')}>
            {CITIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Adresas" error={errors.address}>
          <input value={form.address} onChange={set('address')} placeholder="Vilniaus g. 10" required />
        </Field>
      </div>
      <div className="form-row">
        <Field label="Telefonas" error={errors.phone}>
          <input type="tel" value={form.phone} onChange={set('phone')} placeholder="+370 41 500 500" required />
        </Field>
        <Field label="Darbo laikas" error={errors.workingHours}>
          <input value={form.workingHours} onChange={set('workingHours')} required />
        </Field>
      </div>
      <Actions busy={busy} onCancel={onCancel} label={clinic ? 'Išsaugoti' : 'Sukurti kliniką'} />
    </form>
  );
}

// ---------------- Paslauga ----------------
export function ServiceForm({ clinicId, service, onDone, onCancel }) {
  const { is, user } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState({
    name: service?.name ?? '',
    specialization: service?.specialization ?? '',
    description: service?.description ?? '',
    durationMinutes: service?.durationMinutes ?? 30,
    price: service?.price ?? 40,
    doctorId: service?.doctorId ?? '',
  });
  const { errors, error, busy, run } = useSubmit(onDone);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  // Gydytojų sąrašas pasirinkimui – tik administratoriui (gydytojas paslaugą gali priskirti tik sau)
  useEffect(() => {
    if (is('ADMIN')) http.get('/api/users?role=DOCTOR&pageSize=100').then((r) => setDoctors(r.data)).catch(() => {});
  }, [is]);

  function submit(e) {
    e.preventDefault();
    const body = {
      name: form.name,
      specialization: form.specialization,
      description: form.description || null,
      durationMinutes: Number(form.durationMinutes),
      price: Number(form.price),
      doctorId: is('DOCTOR') ? user.id : (form.doctorId === '' ? null : Number(form.doctorId)),
    };
    const base = `/api/clinics/${clinicId}/services`;
    run(() => (service ? http.put(`${base}/${service.id}`, body) : http.post(base, body)));
  }

  return (
    <form className="form" onSubmit={submit} noValidate>
      {error && <div className="error-box" role="alert">{error}</div>}
      <div className="form-row">
        <Field label="Pavadinimas" error={errors.name}>
          <input value={form.name} onChange={set('name')} placeholder="Neurologo konsultacija" required />
        </Field>
        <Field label="Specializacija" error={errors.specialization}>
          <input value={form.specialization} onChange={set('specialization')} placeholder="Neurologija" list="specs" required />
          <datalist id="specs">
            {['Kardiologija', 'Šeimos medicina', 'Dermatologija', 'Oftalmologija', 'Ortopedija', 'Neurologija', 'Laboratorija'].map((s) => <option key={s} value={s} />)}
          </datalist>
        </Field>
      </div>
      <Field label="Aprašymas" error={errors.description}>
        <textarea rows={3} value={form.description} onChange={set('description')} placeholder="Ką apima paslauga" />
      </Field>
      <div className="form-row">
        <Field label="Trukmė, min." error={errors.durationMinutes}>
          <input type="number" min={5} max={480} step={5} value={form.durationMinutes} onChange={set('durationMinutes')} />
        </Field>
        <Field label="Kaina, €" error={errors.price}>
          <input type="number" min={0} step="0.5" value={form.price} onChange={set('price')} />
        </Field>
      </div>
      {is('ADMIN') && (
        <Field label="Atsakingas gydytojas" error={errors.doctorId}>
          <select value={form.doctorId ?? ''} onChange={set('doctorId')}>
            <option value="">Nepriskirtas</option>
            {doctors.map((d) => <option key={d.id} value={d.id}>{d.firstName} {d.lastName}</option>)}
          </select>
        </Field>
      )}
      <Actions busy={busy} onCancel={onCancel} label={service ? 'Išsaugoti' : 'Sukurti paslaugą'} />
    </form>
  );
}

// ---------------- Registracija vizitui ----------------
function defaultSlot() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(9, 0, 0, 0);
  return toLocalInput(d);
}

export function BookingForm({ service, patients, onDone, onCancel }) {
  const { is } = useAuth();
  const [form, setForm] = useState({ dateTime: defaultSlot(), patientNotes: '', patientId: '' });
  const { errors, error, busy, run } = useSubmit(onDone);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  function submit(e) {
    e.preventDefault();
    const body = { dateTime: fromLocalInput(form.dateTime), patientNotes: form.patientNotes || null };
    if (is('ADMIN')) body.patientId = Number(form.patientId) || undefined;
    run(() => http.post(`/api/clinics/${service.clinicId}/services/${service.id}/appointments`, body));
  }

  return (
    <form className="form" onSubmit={submit} noValidate>
      {error && <div className="error-box" role="alert">{error}</div>}
      <p className="muted">{service.name}{service.doctor ? `, gyd. ${service.doctor.firstName} ${service.doctor.lastName}` : ''}. Trukmė {service.durationMinutes} min.</p>
      {is('ADMIN') && (
        <Field label="Pacientas" error={errors.patientId}>
          <select value={form.patientId} onChange={set('patientId')} required>
            <option value="">Pasirinkite pacientą</option>
            {patients.map((p) => <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>)}
          </select>
        </Field>
      )}
      <Field label="Data ir laikas" error={errors.dateTime}>
        <input type="datetime-local" value={form.dateTime} min={toLocalInput(new Date())} step={900} onChange={set('dateTime')} required />
      </Field>
      <Field label="Pastabos gydytojui" error={errors.patientNotes} hint="Neprivaloma: simptomai, ankstesni tyrimai">
        <textarea rows={3} maxLength={1000} value={form.patientNotes} onChange={set('patientNotes')} />
      </Field>
      <Actions busy={busy} onCancel={onCancel} label="Užsiregistruoti" />
    </form>
  );
}

// ---------------- Vizito redagavimas ----------------
// Laukai priklauso nuo rolės – tokios pat taisyklės kaip API:
// pacientas – laikas, pastabos, atšaukimas; gydytojas – laikas, būsena, išvados; administratorius – viskas.
export function AppointmentForm({ appointment, onDone, onCancel }) {
  const { is } = useAuth();
  const [form, setForm] = useState({
    dateTime: toLocalInput(appointment.dateTime),
    status: appointment.status,
    patientNotes: appointment.patientNotes ?? '',
    doctorConclusion: appointment.doctorConclusion ?? '',
  });
  const { errors, error, busy, run } = useSubmit(onDone);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const statuses = is('PATIENT') ? ['PENDING', 'CANCELLED'] : ['PENDING', 'COMPLETED', 'CANCELLED'];

  function submit(e) {
    e.preventDefault();
    const body = {
      dateTime: fromLocalInput(form.dateTime),
      status: form.status,
      patientNotes: form.patientNotes || null,
      doctorConclusion: form.doctorConclusion || null,
    };
    if (is('PATIENT')) delete body.doctorConclusion;
    if (is('DOCTOR')) delete body.patientNotes;
    run(() => http.put(appointment._links.self.href, body));
  }

  return (
    <form className="form" onSubmit={submit} noValidate>
      {error && <div className="error-box" role="alert">{error}</div>}
      <Field label="Data ir laikas" error={errors.dateTime}>
        <input type="datetime-local" value={form.dateTime} step={900} onChange={set('dateTime')} required />
      </Field>
      <fieldset className="field radio-group">
        <legend className="field__label">Būsena</legend>
        {statuses.map((s) => (
          <label key={s} className={`radio-pill ${STATUS[s].className}`}>
            <input type="radio" name="status" value={s} checked={form.status === s} onChange={set('status')} />
            {STATUS[s].label}
          </label>
        ))}
      </fieldset>
      {!is('DOCTOR') && (
        <Field label="Paciento pastabos" error={errors.patientNotes}>
          <textarea rows={3} maxLength={1000} value={form.patientNotes} onChange={set('patientNotes')} />
        </Field>
      )}
      {!is('PATIENT') && (
        <Field label="Gydytojo išvados" error={errors.doctorConclusion}>
          <textarea rows={4} maxLength={5000} value={form.doctorConclusion} onChange={set('doctorConclusion')} />
        </Field>
      )}
      <Actions busy={busy} onCancel={onCancel} label="Išsaugoti" />
    </form>
  );
}
