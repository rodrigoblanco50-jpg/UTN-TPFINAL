import { Link } from 'react-router-dom';
import { LABELS, formatPrice, formatHour } from '../utils/format';
import CourtImage from './CourtImage';

export default function CourtCard({ court }) {
  return (
    <article className={`card court-card ${court.isActive ? '' : 'is-inactive'}`}>
      {/* Copia decorativa de la foto: en hover se expande y queda de fondo de toda la tarjeta */}
      {court.imageUrl && (
        <div className="court-card__cover" style={{ backgroundImage: `url("${court.imageUrl}")` }} aria-hidden="true" />
      )}
      <CourtImage court={court} />
      <div className="card__body">
        <div className="court-card__tags">
          <span className="badge">{court.format}</span>
          <span className="badge badge--soft">{LABELS.type[court.type]}</span>
          <span className="badge badge--soft">{LABELS.surface[court.surface]}</span>
          {!court.isActive && <span className="badge badge--danger">No disponible</span>}
        </div>
        <h3 className="card__title">{court.name}</h3>
        <p className="muted">📍 {court.address}</p>
        <p className="muted">🕒 {formatHour(court.openingHour)} a {formatHour(court.closingHour)}</p>
        <div className="card__footer">
          <span className="price">{formatPrice(court.pricePerHour)}<small>/hora</small></span>
          <Link to={`/courts/${court._id}`} className="btn btn--primary btn--sm">Ver cancha</Link>
        </div>
      </div>
    </article>
  );
}
