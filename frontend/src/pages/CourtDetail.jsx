import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { courtsApi } from '../api/courts';
import { useAuth } from '../context/AuthContext';
import { useAsync } from '../utils/useAsync';
import { getErrorMessage } from '../utils/errors';
import { LABELS, formatHour, formatPrice, todayStr } from '../utils/format';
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
            <div><dt>Precio</dt><dd className="price">{formatPrice(court.pricePerHour)}<small>/hora</small></dd></div>
          </dl>

          {court.isActive ? (
            isAuthenticated ? (
              <Link to={`/reservations/new?court=${court._id}&date=${date}`} className="btn btn--primary btn--block btn--lg">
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
          <input type="date" value={date} min={todayStr()} max={todayStr(60)} onChange={(e) => e.target.value && setDate(e.target.value)} aria-label="Fecha" />
        </div>
        {availability.loading && <Loader text="Cargando horarios..." />}
        {availability.error && <Alert type="error" onRetry={availability.reload}>{availability.error}</Alert>}
        {availability.data && (
          <AvailabilityGrid openingHour={court.openingHour} closingHour={court.closingHour} busy={availability.data.busy} />
        )}
      </div>
    </section>
  );
}
