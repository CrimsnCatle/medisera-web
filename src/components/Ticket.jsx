// Vizito "talonas" – kortelė su nuplėšiama šonine dalimi, kurioje didelėmis raidėmis data ir laikas
import { MapPin, Stethoscope, User } from 'lucide-react';
import { StatusBadge, fmtTime, fmtWeekday, dateParts } from './ui';


export default function Ticket({ appointment, service, clinic, showPatient, stamped, children }) {
  const a = appointment;
  const s = service || a.service;
  const c = clinic || s?.clinic;
  const doctor = s?.doctor;
  const date = dateParts(a.dateTime);
  return (
    <article className={`ticket ticket--${a.status.toLowerCase()} ${stamped ? 'ticket--stamped' : ''}`}>
      <div className="ticket__stub">
        <span className="ticket__month">{date.month}</span>
        <span className="ticket__day">{date.day}</span>
        <span className="ticket__time">{fmtTime(a.dateTime)}</span>
        <span className="ticket__no">Nr. {String(a.id).padStart(5, '0')}</span>
      </div>
      <div className="ticket__main">
        <div className="ticket__top">
          <h3>{s?.name}</h3>
          <StatusBadge status={a.status} />
        </div>
        <p className="ticket__weekday">{date.year} m., {fmtWeekday(a.dateTime)}</p>
        <ul className="ticket__meta">
          {c && <li><MapPin size={16} aria-hidden />{c.name}{c.address ? `, ${c.address}` : ''}</li>}
          {doctor && <li><Stethoscope size={16} aria-hidden />gyd. {doctor.firstName} {doctor.lastName}</li>}
          {showPatient && a.patient && <li><User size={16} aria-hidden />{a.patient.firstName} {a.patient.lastName}</li>}
        </ul>
        {a.patientNotes && <p className="ticket__note"><strong>Pastabos:</strong> {a.patientNotes}</p>}
        {a.doctorConclusion && <p className="ticket__note ticket__note--doctor"><strong>Gydytojo išvados:</strong> {a.doctorConclusion}</p>}
        {children && <div className="ticket__actions">{children}</div>}
      </div>
      {stamped && <span className="ticket__stamp" aria-hidden>Užregistruota</span>}
    </article>
  );
}
