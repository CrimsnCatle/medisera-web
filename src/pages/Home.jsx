// Pradžios puslapis: įvadas ir klinikų sąrašas su paieška, filtru pagal miestą ir puslapiavimu
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus, MapPin, Clock, Phone, Building2 } from 'lucide-react';
import { http, qs } from '../api';
import { useAuth } from '../auth';
import { useToast } from '../components/Toast';
import Modal from '../components/Modal';
import { ClinicForm } from '../forms/Forms';
import { Skeleton, Empty, ErrorBox, Pagination } from '../components/ui';

export const cityImage = (city) => {
  const known = { Kaunas: 'kaunas', Vilnius: 'vilnius', 'Klaipėda': 'klaipeda' };
  return `/images/${known[city] || 'clinic'}.svg`;
};

export default function Home() {
  const { user, is } = useAuth();
  const notify = useToast();
  const [filters, setFilters] = useState({ search: '', city: '' });
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [creating, setCreating] = useState(false);

  const load = useCallback(() => {
    setResult(null);
    http.get(`/api/clinics${qs({ ...filters, page, pageSize: 6 })}`).then(setResult).catch(setError);
  }, [filters, page]);

  useEffect(() => {
    const t = setTimeout(load, 250); // paieška vykdoma, kai naudotojas nustoja rašyti
    return () => clearTimeout(t);
  }, [load]);

  const setFilter = (k) => (e) => { setPage(1); setFilters({ ...filters, [k]: e.target.value }); };

  return (
    <>
      <section className="hero">
        <div className="hero__text">
          <h1>Talonas pas gydytoją be skambučių į registratūrą</h1>
          <p className="hero__lead">
            Pasirinkite kliniką ir paslaugą, nurodykite jums tinkamą laiką. Vizito informaciją ir gydytojo
            išvadas rasite savo paskyroje.
          </p>
          <div className="hero__actions">
            <a href="#clinics" className="btn btn--primary btn--lg">Rinktis kliniką</a>
            {!user && <Link to="/register" className="btn btn--ghost btn--lg">Sukurti paskyrą</Link>}
          </div>
        </div>
        <figure className="hero__art">
          <img src="/images/hero.svg" alt="Vizito talonas: kardiologo konsultacija, sausio 15 d. 9.00" width="560" height="420" />
        </figure>
      </section>

      <section id="clinics" className="page">
        <div className="section-head">
          <h2>Klinikos</h2>
          {is('ADMIN') && (
            <button type="button" className="btn btn--primary" onClick={() => setCreating(true)}>
              <Plus size={18} aria-hidden />Nauja klinika
            </button>
          )}
        </div>

        <div className="filters">
          <label className="search">
            <Search size={18} aria-hidden />
            <input type="search" placeholder="Ieškoti pagal pavadinimą ar adresą" value={filters.search} onChange={setFilter('search')} aria-label="Paieška" />
          </label>
          <select value={filters.city} onChange={setFilter('city')} aria-label="Miestas">
            <option value="">Visi miestai</option>
            <option>Kaunas</option>
            <option>Vilnius</option>
            <option>Klaipėda</option>
          </select>
        </div>

        <ErrorBox error={error} />
        {!result && !error && <Skeleton rows={3} height={300} />}
        {result && result.data.length === 0 && (
          <Empty icon={Building2} title="Klinikų nerasta">
            <p>Pakeiskite paieškos tekstą arba pasirinkite kitą miestą.</p>
          </Empty>
        )}
        {result && result.data.length > 0 && (
          <ul className="clinic-grid">
            {result.data.map((c) => (
              <li key={c.id}>
                <Link to={`/clinics/${c.id}`} className="clinic-card">
                  <img className="clinic-card__img" src={cityImage(c.city)} alt="" loading="lazy" />
                  <div className="clinic-card__body">
                    <h3>{c.name}</h3>
                    <p><MapPin size={16} aria-hidden />{c.address}, {c.city}</p>
                    <p><Clock size={16} aria-hidden />{c.workingHours}</p>
                    <p><Phone size={16} aria-hidden />{c.phone}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <Pagination meta={result?.meta} onPage={setPage} />
      </section>

      <Modal open={creating} title="Nauja klinika" onClose={() => setCreating(false)}>
        <ClinicForm
          onCancel={() => setCreating(false)}
          onDone={(c) => { setCreating(false); notify(`Klinika „${c.name}“ sukurta`); load(); }}
        />
      </Modal>
    </>
  );
}
