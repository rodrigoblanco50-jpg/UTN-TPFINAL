import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { courtsApi } from '../api/courts';
import { useAuth } from '../context/AuthContext';
import { useAsync } from '../utils/useAsync';
import { getErrorMessage } from '../utils/errors';
import { LABELS, formatHour, formatPrice, formatRange, todayStr } from '../utils/format';
import { nextSelection } from '../utils/slots';
import Loader from '../components/Loader';
import Alert from '../components/Alert';
import CourtImage from '../components/CourtImage';
import AvailabilityGrid from '../components/AvailabilityGrid';

export default function CourtDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin } = useAuth();
  const [date, setDate] = useState(todayStr());
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [selected, setSelected] = useState(null); // horario elegido en la grilla { start, end }

  const { data: court, loading, error, reload } = useAsync(() => courtsApi.get(id), [id]);
  const availability = useAsync(() => courtsApi.availability(id, date), [id, date]);

  const handleDelete = async () => {
    if (!window.confirm(`¿Eliminar la cancha "${court.name}"? Esta acción no se puede deshacer.`)) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await courtsApi.remove(id);
      navigate('/courts', { replace: true });
    } catch (err) {
      setDeleteError(getErrorMessage(err));
      setDeleting(false);
    }
  };

  // Link al formulario de reserva con la cancha, la fecha y (si hay) el horario elegido
  const reserveUrl = `/reservations/new?court=${id}&date=${date}` + (selected ? `&start=${selected.start}&end=${selected.end}` : '');
  const busy = availability.data?.busy || [];
  const isFree = (h) => !busy.some((b) => h >= b.startHour && h < b.endHour);
  const canReserve = court?.isActive;

  if (loading) return <Loader />;
  if (error) return <section className="container page"><Alert type="error" onRetry={reload}>{error}</Alert></section>;

  return (
    <section className="container page">
      <Link to="/courts" className="back-link">← Volver a canchas</Link>

      <div className="detail">
        <CourtImage court={court} className="detail__image" />

        <div className="detail__info card">
          <div className="court-card__tags">
            <span className="badge">{court.format}</span>
            <span className="badge badge--soft">{LABELS.type[court.type]}</span>
            <span className="badge badge--soft">{LABELS.surface[court.surface]}</span>
            {!court.isActive && <span className="badge badge--danger">No disponible</span>}
          </div>
          <h1>{court.name}</h1>
          <dl className="specs">
            <div><dt>Dirección</dt><dd>{court.address}</dd></div>
            <div><dt>Horario</dt><dd>{formatHour(court.openingHour)} a {formatHour(court.closingHour)}</dd></div>
            <div><dt>Formato</dt><dd>{LABELS.format[court.format]}</dd></div>
            <div><dt>Precio</dt><dd className="price">{formatPrice(court.pricePerHour)}{court.pricePerHour > 0 && <small>/hora</small>}</dd></div>
          </dl>

          {court.isActive ? (
            isAuthenticated ? (
              <Link to={reserveUrl} className="btn btn--primary btn--block btn--lg">
                Reservar esta cancha
              </Link>
            ) : (
              <Link to="/login" state={{ from: { pathname: `/courts/${court._id}` } }} className="btn btn--primary btn--block btn--lg">
                Ingresá para reservar
              </Link>
            )
          ) : (
            <Alert type="info">Esta cancha no está tomando reservas por el momento.</Alert>
          )}

          {isAdmin && (
            <div className="admin-actions">
              <p className="muted small">Administración · cargada por {court.createdBy?.name ?? '—'}</p>
              <Alert type="error">{deleteError}</Alert>
              <div className="btn-row">
                <Link to={`/courts/${court._id}/edit`} className="btn btn--ghost">Editar</Link>
                <button className="btn btn--danger" onClick={handleDelete} disabled={deleting}>
                  {deleting ? 'Eliminando...' : 'Eliminar'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="card availability">
        <div className="availability__header">
          <h2>Disponibilidad</h2>
          <input type="date" value={date} min={todayStr()} max={todayStr(60)} onChange={(e) => { if (e.target.value) { setDate(e.target.value); setSelected(null); } }} aria-label="Fecha" />
        </div>
        {availability.loading && <Loader text="Cargando horarios..." />}
        {availability.error && <Alert type="error" onRetry={availability.reload}>{availability.error}</Alert>}
        {availability.data && (
          <AvailabilityGrid
            openingHour={court.openingHour}
            closingHour={court.closingHour}
            busy={busy}
            selected={selected}
            onPick={canReserve ? (h) => setSelected(nextSelection(selected, h, isFree)) : undefined}
          />
        )}
        {canReserve && !selected && availability.data && (
          <p className="muted small">Tocá un horario libre para elegirlo (y otro posterior para alargar el turno, hasta 4 h).</p>
        )}
        {selected && (
          <div className="pick-bar">
            <div>
              <strong>{formatRange(selected.start, selected.end)}</strong>
              <span className="muted"> · {selected.end - selected.start} h · {formatPrice((selected.end - selected.start) * court.pricePerHour)}</span>
            </div>
            {/* Si no hay sesión, ProtectedRoute manda al login y después vuelve acá con el horario */}
            <Link to={reserveUrl} className="btn btn--primary">Reservar este horario</Link>
          </div>
        )}
      </div>
    </section>
  );
}
