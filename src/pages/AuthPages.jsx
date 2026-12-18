// Prisijungimo ir registracijos puslapiai
import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { LogIn, UserPlus, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../auth';
import { useToast } from '../components/Toast';
import { Field, fieldErrors } from '../components/ui';

function PasswordInput({ value, onChange, autoComplete }) {
  const [show, setShow] = useState(false);
  return (
    <span className="input-with-btn">
      <input
        type={show ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        required
      />
      <button type="button" className="icon-btn" onClick={() => setShow((s) => !s)} aria-label={show ? 'Slėpti slaptažodį' : 'Rodyti slaptažodį'}>
        {show ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </span>
  );
}

export function LoginPage() {
  const { login, user } = useAuth();
  const notify = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const u = await login(email, password);
      notify(`Sveiki, ${u.firstName}!`);
      navigate(location.state?.from || (u.role === 'PATIENT' ? '/' : '/appointments'), { replace: true });
    } catch (err) {
      setError(err.status === 401 ? 'Neteisingas el. paštas arba slaptažodis' : err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page auth-page">
      <form className="auth-card" onSubmit={submit} noValidate>
        <h1>Prisijungimas</h1>
        <p className="muted">Prisijunkite, kad galėtumėte registruotis vizitams ir matyti jų istoriją.</p>
        {error && <div className="error-box" role="alert">{error}</div>}
        <Field label="El. paštas">
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
        </Field>
        <Field label="Slaptažodis">
          <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
        </Field>
        <button className="btn btn--primary btn--block" disabled={busy}>
          <LogIn size={18} aria-hidden />{busy ? 'Jungiamasi…' : 'Prisijungti'}
        </button>
        <p className="auth-card__switch">Neturite paskyros? <Link to="/register">Registruokitės</Link></p>
        <details className="demo-accounts">
          <summary>Demonstracinės paskyros</summary>
          <p>Slaptažodis visoms: <code>Medisera2026!</code></p>
          <ul>
            {[
              ['admin@medisera.lt', 'administratorius'],
              ['tomas.petraitis@medisera.lt', 'gydytojas'],
              ['jonas.jonaitis@example.com', 'pacientas'],
            ].map(([mail, role]) => (
              <li key={mail}>
                <button type="button" className="link-btn" onClick={() => { setEmail(mail); setPassword('Medisera2026!'); }}>
                  {mail}
                </button> – {role}
              </li>
            ))}
          </ul>
        </details>
      </form>
    </div>
  );
}

export function RegisterPage() {
  const { register, user } = useAuth();
  const notify = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setError(null);
    try {
      await register(form);
      notify('Paskyra sukurta. Galite registruotis vizitui.');
      navigate('/');
    } catch (err) {
      if (err.status === 409) setErrors({ email: 'Šis el. paštas jau užregistruotas' });
      else if (err.status === 422) setErrors(fieldErrors(err));
      else setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page auth-page">
      <form className="auth-card" onSubmit={submit} noValidate>
        <h1>Registracija</h1>
        <p className="muted">Sukurkite paciento paskyrą. Gydytojo teises suteikia administratorius.</p>
        {error && <div className="error-box" role="alert">{error}</div>}
        <div className="form-row">
          <Field label="Vardas" error={errors.firstName}>
            <input value={form.firstName} onChange={set('firstName')} autoComplete="given-name" required />
          </Field>
          <Field label="Pavardė" error={errors.lastName}>
            <input value={form.lastName} onChange={set('lastName')} autoComplete="family-name" required />
          </Field>
        </div>
        <Field label="El. paštas" error={errors.email}>
          <input type="email" value={form.email} onChange={set('email')} autoComplete="email" required />
        </Field>
        <Field label="Slaptažodis" error={errors.password} hint="Bent 8 simboliai, raidė ir skaitmuo">
          <PasswordInput value={form.password} onChange={set('password')} autoComplete="new-password" />
        </Field>
        <button className="btn btn--primary btn--block" disabled={busy}>
          <UserPlus size={18} aria-hidden />{busy ? 'Kuriama…' : 'Sukurti paskyrą'}
        </button>
        <p className="auth-card__switch">Jau turite paskyrą? <Link to="/login">Prisijunkite</Link></p>
      </form>
    </div>
  );
}
