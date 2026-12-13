import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { reservationsApi } from '../api/reservations';
import { useAuth } from '../context/AuthContext';
import { useAsync } from '../utils/useAsync';
import { getErrorMessage } from '../utils/errors';
import { LABELS, formatDate, formatPrice, formatRange, hasStarted } from '../utils/format';
import Loader from '../components/Loader';
import Alert from '../components/Alert';

export default function ReservationDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: r, loading, error, reload } = useAsync(() => reservationsApi.get(id), [id]);
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);

  // Ejecuta una acción (cancelar / eliminar) con confirmación previa
  const runAction = async (question, action) => {
    if (!window.confirm(question)) return;
    setBusy(true);
    setActionError('');
    try {
      await action();
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleCancel = () =>
    runAction('¿Cancelar esta reserva? El horario quedará libre para otros.', async () => {
      await reservationsApi.cancel(id);
      reload();
    });

  const handleDelete = () =>
    runAction('¿Eliminar definitivamente esta reserva?', async () => {
      await reservationsApi.remove(id);
      navigate('/reservations', { replace: true });
    });

  if (loading) return <Loader />;
  if (error) return <section className="container page"><Alert type="error" onRetry={reload}>{error}</Alert></section>;

  const isOwner = r.user?._id === user._id;
  const started = hasStarted(r.date, r.startHour);
  const editable = isOwner && r.status === 'confirmed' && !started;
  const statusText = r.status === 'confirmed' && started ? 'Finalizada' : LABELS.status[r.status];
  const statusClass = r.status === 'cancelled' ? 'badge--danger' : started ? 'badge--soft' : 'badge--success';

  return (
    <section className="container page page--narrow">
      <Link to={isOwner ? '/reservations' : '/admin/reservations'} className="back-link">← Volver</Link>

      <article className="card ticket">
        <header className="ticket__header">
          <div>
            <p className="muted small">Reserva #{r._id.slice(-6).toUpperCase()}</p>
            <h1>{r.court?.name ?? 'Cancha eliminada'}</h1>
            {r.court && <p className="muted">📍 {r.court.address}</p>}
          </div>
          <span className={`badge ${statusClass}`}>{statusText}</span>
        </header>

        <dl className="specs">
          <div><dt>Fecha</dt><dd>{formatDate(r.date)}</dd></div>
          <div><dt>Horario</dt><dd>{formatRange(r.startHour, r.endHour)}</dd></div>
          <div><dt>Duración</dt><dd>{r.endHour - r.startHour} h</dd></div>
          {r.court && <div><dt>Formato</dt><dd>{LABELS.format[r.court.format]}</dd></div>}
          {r.firstName && <div><dt>Jugador</dt><dd>{r.firstName} {r.lastName}</dd></div>}
          {r.phone && <div><dt>Teléfono</dt><dd>{r.phone}</dd></div>}
          {r.email && <div><dt>Email</dt><dd>{r.email}</dd></div>}
          {r.paymentMethod && <div><dt>Pago</dt><dd>{LABELS.payment[r.paymentMethod]}</dd></div>}
          {r.discount > 0 && <div><dt>Descuento efectivo</dt><dd>− {formatPrice(r.discount)}</dd></div>}
          <div><dt>Total</dt><dd className="price">{formatPrice(r.totalPrice)}</dd></div>
          {!isOwner && r.user && <div><dt>Reservó</dt><dd>{r.user.name} · {r.user.email}</dd></div>}
        </dl>
        {r.notes && <p className="ticket__notes">📝 {r.notes}</p>}

        <Alert type="error">{actionError}</Alert>

        {isOwner && (
          <div className="btn-row">
            {editable && <Link to={`/reservations/${id}/edit`} className="btn btn--primary">Editar</Link>}
            {editable && <button className="btn btn--ghost" onClick={handleCancel} disabled={busy}>Cancelar reserva</button>}
            <button className="btn btn--danger" onClick={handleDelete} disabled={busy}>Eliminar</button>
          </div>
        )}
      </article>
    </section>
  );
}
