// Klinikos panelė: duomenys iš kelių esybių (klinika, paslaugos, vizitai, gydytojai, pacientai)
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Stethoscope, Users, CalendarClock, Wallet, SearchX } from 'lucide-react';
import { http } from '../api';
import { Skeleton, Empty, STATUS, fmtShortDate, fmtTime, fmtPrice } from '../components/ui';

export default function Dashboard() {
  const { clinicId } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    setData(null);
    http.get(`/api/clinics/${clinicId}/dashboard`).then(setData).catch(setError);
  }, [clinicId]);

  if (error) {
    return (
      <div className="page">
        <Empty icon={SearchX} title={error.status === 403 ? 'Šios klinikos panelė jums neprieinama' : 'Nepavyko įkelti panelės'}>
          <p>{error.status === 403 ? 'Gydytojas mato tik tų klinikų panelę, kuriose teikia paslaugas.' : error.message}</p>
          <Link to={`/clinics/${clinicId}`} className="btn btn--primary">Grįžti į kliniką</Link>
        </Empty>
      </div>
    );
  }
  if (!data) return <div className="page"><Skeleton rows={1} height={120} /><Skeleton rows={2} height={220} /></div>;

  const { clinic, stats, services, upcomingAppointments } = data;
  const total = stats.appointmentsCount || 1;
  const tiles = [
    { icon: Stethoscope, value: stats.servicesCount, label: 'paslaugos' },
    { icon: CalendarClock, value: stats.appointmentsCount, label: 'vizitai iš viso' },
    { icon: Users, value: stats.uniquePatients, label: 'skirtingi pacientai' },
    { icon: Wallet, value: fmtPrice(stats.completedRevenue), label: 'įvykusių vizitų suma' },
  ];

  return (
    <div className="page">
      <Link to={`/clinics/${clinic.id}`} className="back-link"><ArrowLeft size={18} aria-hidden />{clinic.name}</Link>
      <h1>Klinikos panelė</h1>

      <ul className="stat-grid">
        {tiles.map(({ icon: Icon, value, label }) => (
          <li key={label} className="stat">
            <Icon size={22} aria-hidden />
            <span className="stat__value">{value}</span>
            <span className="stat__label">{label}</span>
          </li>
        ))}
      </ul>

      <section className="panel">
        <h2>Vizitai pagal būseną</h2>
        <div className="status-bar" role="img" aria-label={Object.entries(stats.appointmentsByStatus).map(([k, v]) => `${STATUS[k].label}: ${v}`).join(', ')}>
          {Object.entries(stats.appointmentsByStatus).map(([k, v]) => v > 0 && (
            <span key={k} className={`status-bar__part ${STATUS[k].className}`} style={{ flexGrow: v / total }} />
          ))}
        </div>
        <ul className="legend">
          {Object.entries(stats.appointmentsByStatus).map(([k, v]) => (
            <li key={k}><span className={`legend__dot ${STATUS[k].className}`} />{STATUS[k].label}: <strong>{v}</strong></li>
          ))}
        </ul>
      </section>

      <div className="two-col">
        <section className="panel">
          <h2>Paslaugos</h2>
          <table className="table">
            <thead>
              <tr><th>Paslauga</th><th>Gydytojas</th><th className="num">Vizitai</th><th className="num">Laukia</th></tr>
            </thead>
            <tbody>
              {services.map((s) => (
                <tr key={s.id}>
                  <td>{s.name}<small>{s.specialization}</small></td>
                  <td>{s.doctor ? `${s.doctor.firstName} ${s.doctor.lastName}` : '—'}</td>
                  <td className="num">{s.appointmentsCount}</td>
                  <td className="num">{s.pendingCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="panel">
          <h2>Artimiausi vizitai</h2>
          {upcomingAppointments.length === 0 ? (
            <p className="muted">Laukiamų vizitų nėra.</p>
          ) : (
            <ol className="upcoming">
              {upcomingAppointments.map((a) => (
                <li key={a.id}>
                  <time dateTime={a.dateTime}>
                    <strong>{fmtTime(a.dateTime)}</strong>
                    <span>{fmtShortDate(a.dateTime)}</span>
                  </time>
                  <div>
                    <strong>{a.patient.firstName} {a.patient.lastName}</strong>
                    <span>{a.service.name}{a.doctor ? `, gyd. ${a.doctor.lastName}` : ''}</span>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}
