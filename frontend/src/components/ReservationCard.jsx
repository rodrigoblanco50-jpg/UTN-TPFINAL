import { Link } from 'react-router-dom';
import { LABELS, formatDate, formatPrice, formatRange, hasStarted } from '../utils/format';

// showUser: en el listado del admin se muestra quién reservó
export default function ReservationCard({ reservation, showUser = false }) {
  const { court, user, status } = reservation;
  const past = hasStarted(reservation.date, reservation.startHour);
  const statusClass = status === 'cancelled' ? 'badge--danger' : past ? 'badge--soft' : 'badge--success';
  const statusText = status === 'confirmed' && past ? 'Finalizada' : LABELS.status[status];

  return (
    <article className={`card reservation-card ${status === 'cancelled' ? 'is-inactive' : ''}`}>
      <div className="reservation-card__date">
        <span>{formatDate(reservation.date)}</span>
        <strong>{formatRange(reservation.startHour, reservation.endHour)}</strong>
      </div>
      <div className="reservation-card__info">
        <h3 className="card__title">{court?.name ?? 'Cancha eliminada'}</h3>
        {court && <p className="muted">📍 {court.address}</p>}
        {showUser && user && <p className="muted">👤 {reservation.firstName ? `${reservation.firstName} ${reservation.lastName}` : user.name} · {reservation.phone || user.email}</p>}
      </div>
      <div className="reservation-card__side">
        <span className={`badge ${statusClass}`}>{statusText}</span>
        <span className="price">{formatPrice(reservation.totalPrice)}</span>
        {reservation.paymentMethod && <span className="muted small">{LABELS.payment[reservation.paymentMethod]}</span>}
        <Link to={`/reservations/${reservation._id}`} className="btn btn--ghost btn--sm">Ver detalle</Link>
      </div>
    </article>
  );
}
