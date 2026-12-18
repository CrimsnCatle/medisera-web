// Puslapio karkasas: antraštė (header) su meniu, turinys ir poraštė (footer)
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Building2, CalendarCheck, Users, LogIn, UserPlus, LogOut, Menu, X, CircleUser, Phone, Mail, MapPin,
} from 'lucide-react';
import { useAuth, ROLE_NAMES } from '../auth';
import { useToast } from './Toast';

export function Logo() {
  return (
    <svg className="logo__mark" viewBox="0 0 40 40" aria-hidden="true">
      <rect x="2" y="8" width="36" height="24" rx="5" fill="currentColor" />
      <circle cx="2" cy="20" r="4" fill="var(--paper)" />
      <circle cx="38" cy="20" r="4" fill="var(--paper)" />
      <path d="M17 14h6v4h4v6h-4v4h-6v-4h-4v-6h4z" fill="var(--paper)" />
    </svg>
  );
}

export default function Layout() {
  const { user, logout, is } = useAuth();
  const notify = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  // Perėjus į kitą puslapį mobilusis meniu užsidaro
  useEffect(() => { setMenuOpen(false); }, [location.pathname]);

  async function handleLogout() {
    await logout();
    notify('Atsijungėte');
    navigate('/');
  }

  return (
    <div className="app">
      <header className="site-header">
        <div className="site-header__inner">
          <Link to="/" className="logo" aria-label="Medisera – pradžia">
            <Logo />
            <span className="logo__word">Medisera</span>
          </Link>

          <button
            type="button"
            className="hamburger"
            aria-expanded={menuOpen}
            aria-controls="main-nav"
            aria-label={menuOpen ? 'Uždaryti meniu' : 'Atidaryti meniu'}
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          <nav id="main-nav" className={`nav ${menuOpen ? 'nav--open' : ''}`}>
            <NavLink to="/" end className="nav__link"><Building2 size={18} aria-hidden />Klinikos</NavLink>
            {user && (
              <NavLink to="/appointments" className="nav__link">
                <CalendarCheck size={18} aria-hidden />
                {is('PATIENT') ? 'Mano vizitai' : 'Vizitai'}
              </NavLink>
            )}
            {is('ADMIN') && (
              <NavLink to="/admin/users" className="nav__link"><Users size={18} aria-hidden />Naudotojai</NavLink>
            )}

            <div className="nav__account">
              {user ? (
                <>
                  <span className="user-chip" title={user.email}>
                    <CircleUser size={18} aria-hidden />
                    <span>{user.firstName} {user.lastName}</span>
                    <small>{ROLE_NAMES[user.role]}</small>
                  </span>
                  <button type="button" className="nav__link nav__button" onClick={handleLogout}>
                    <LogOut size={18} aria-hidden />Atsijungti
                  </button>
                </>
              ) : (
                <>
                  <NavLink to="/login" className="nav__link"><LogIn size={18} aria-hidden />Prisijungti</NavLink>
                  <NavLink to="/register" className="btn btn--primary btn--sm"><UserPlus size={18} aria-hidden />Registruotis</NavLink>
                </>
              )}
            </div>
          </nav>
        </div>
      </header>

      <main className="site-main">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="site-footer__inner">
          <div>
            <Link to="/" className="logo logo--footer"><Logo /><span className="logo__word">Medisera</span></Link>
            <p>Registracija pas gydytojus Kauno, Vilniaus ir Klaipėdos klinikose.</p>
          </div>
          <ul className="footer-contacts">
            <li><Phone size={16} aria-hidden />+370 37 400 100</li>
            <li><Mail size={16} aria-hidden />info@medisera.lt</li>
            <li><MapPin size={16} aria-hidden />Savanorių pr. 120, Kaunas</li>
          </ul>
          <p className="site-footer__note">© {new Date().getFullYear()} Medisera. KTU T120B165 laboratorinis darbas, Pijus Buknys.</p>
        </div>
      </footer>
    </div>
  );
}
