import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { courtsApi } from '../api/courts';
import { reservationsApi } from '../api/reservations';
import { useAsync } from '../utils/useAsync';
import { getErrorMessage, getFieldErrors } from '../utils/errors';
import { formatHour, formatPrice, todayStr } from '../utils/format';
import Field from '../components/Field';
import Alert from '../components/Alert';
import Loader from '../components/Loader';
import AvailabilityGrid from '../components/AvailabilityGrid';

const MAX_HOURS = 4;

// Crear (/reservations/new?court=..&date=..) y editar (/reservations/:id/edit)
export default function ReservationForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    court: params.get('court') || '',
    date: params.get('date') && params.get('date') >= todayStr() ? params.get('date') : todayStr(),
    startHour: '', endHour: '', players: '', notes: '',
  });
  const [original, setOriginal] = useState(null); // reserva original (al editar)
  const [loadingReservation, setLoadingReservation] = useState(isEdit);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Canchas disponibles para elegir
  const courts = useAsync(() => courtsApi.list({ active: true }), []);

  // Al editar: precargamos la reserva
  useEffect(() => {
    if (!isEdit) return;
    reservationsApi
      .get(id)
      .then(({ data: r }) => {
        setOriginal(r);
        setForm({
          court: r.court?._id || '', date: r.date, startHour: r.startHour, endHour: r.endHour,
          players: r.players ?? '', notes: r.notes ?? '',
        });
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoadingReservation(false));
  }, [id, isEdit]);

  const court = useMemo(() => courts.data?.find((c) => c._id === form.court), [courts.data, form.court]);

  // Horarios ocupados de la cancha y fecha elegidas
  const availability = useAsync(
    () => (form.court ? courtsApi.availability(form.court, form.date) : Promise.resolve({ data: null })),
    [form.court, form.date],
  );
  const busy = availability.data?.busy || [];

  // Al editar, los horarios de la propia reserva no cuentan como ocupados
  const ignore = original && original.court?._id === form.court && original.date === form.date
    ? { start: original.startHour, end: original.endHour }
    : null;

  const isFree = (h) =>
    !busy.some((b) => h >= b.startHour && h < b.endHour) || (ignore && h >= ignore.start && h < ignore.end);

  const start = form.startHour === '' ? null : Number(form.startHour);
  const end = form.endHour === '' ? null : Number(form.endHour);
  const hours = start !== null && end !== null ? end - start : 0;

  // Click en la grilla: 1er click = inicio (1 hora); 2do click posterior = extiende hasta esa hora
  const pickSlot = (h) => {
    if (start !== null && h >= start && h < start + MAX_HOURS) {
      const range = Array.from({ length: h - start + 1 }, (_, i) => start + i);
      if (range.every(isFree)) return setForm({ ...form, endHour: h + 1 });
    }
    setForm({ ...form, startHour: h, endHour: h + 1 });
  };

  const onChange = (e) => {
    const { name, value } = e.target;
    // Si cambia la cancha o la fecha, se borra la selección de horario
    if (name === 'court' || name === 'date') return setForm({ ...form, [name]: value, startHour: '', endHour: '' });
    setForm({ ...form, [name]: value });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    if (!form.court || start === null || end === null) {
      setError('Elegí una cancha, una fecha y un horario.');
      return;
    }
    setSubmitting(true);
    const payload = {
      court: form.court,
      date: form.date,
      startHour: start,
      endHour: end,
      notes: form.notes.trim(),
      players: form.players === '' ? (isEdit ? null : undefined) : Number(form.players),
    };
    try {
      const res = isEdit ? await reservationsApi.update(id, payload) : await reservationsApi.create(payload);
      navigate(`/reservations/${res.data._id}`, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
      setFieldErrors(getFieldErrors(err));
      setSubmitting(false);
      availability.reload(); // por si alguien reservó ese horario mientras tanto
    }
  };

  if (loadingReservation || courts.loading) return <Loader />;

  const hourRange = court ? Array.from({ length: court.closingHour - court.openingHour }, (_, i) => court.openingHour + i) : [];

  // Horas de fin válidas: hasta MAX_HOURS después del inicio, sin pasar el cierre
  // y cortando en la primera hora ocupada
  const endOptions = [];
  if (court && start !== null) {
    for (let h = start + 1; h <= Math.min(start + MAX_HOURS, court.closingHour); h++) {
      if (!isFree(h - 1)) break;
      endOptions.push(h);
    }
  }

  return (
    <section className="container page page--narrow">
      <Link to={isEdit ? `/reservations/${id}` : '/courts'} className="back-link">← Volver</Link>
      <form className="card form" onSubmit={onSubmit} noValidate>
        <h1>{isEdit ? 'Editar reserva' : 'Nueva reserva'}</h1>
        {courts.error && <Alert type="error" onRetry={courts.reload}>{courts.error}</Alert>}
        <Alert type="error">{error}</Alert>

        <div className="form__row">
          <Field label="Cancha" name="court" error={fieldErrors.court}>
            <select id="field-court" name="court" value={form.court} onChange={onChange} required>
              <option value="">Elegí una cancha</option>
              {courts.data?.map((c) => (
                <option key={c._id} value={c._id}>{c.name} ({c.format})</option>
              ))}
            </select>
          </Field>
          <Field label="Fecha" name="date" type="date" value={form.date} min={todayStr()} max={todayStr(60)} onChange={onChange} error={fieldErrors.date} required />
        </div>

        {court && (
          <div className="form__block">
            <p className="label">Horario <span className="muted small">(tocá la hora de inicio y luego la de fin · máx. {MAX_HOURS} h)</span></p>
            {availability.loading && <Loader text="Cargando horarios..." />}
            {availability.error && <Alert type="error" onRetry={availability.reload}>{availability.error}</Alert>}
            {!availability.loading && !availability.error && (
              <AvailabilityGrid
                openingHour={court.openingHour}
                closingHour={court.closingHour}
                busy={busy}
                ignore={ignore}
                selected={start !== null && end !== null ? { start, end } : null}
                onPick={pickSlot}
              />
            )}

            <div className="form__row">
              <Field label="Desde" name="startHour" error={fieldErrors.startHour}>
                <select id="field-startHour" name="startHour" value={form.startHour} onChange={(e) => setForm({ ...form, startHour: e.target.value, endHour: Number(e.target.value) + 1 })}>
                  <option value="">--</option>
                  {hourRange.map((h) => <option key={h} value={h} disabled={!isFree(h)}>{formatHour(h)}</option>)}
                </select>
              </Field>
              <Field label="Hasta" name="endHour" error={fieldErrors.endHour}>
                <select id="field-endHour" name="endHour" value={form.endHour} onChange={onChange} disabled={start === null}>
                  <option value="">--</option>
                  {endOptions.map((h) => <option key={h} value={h}>{formatHour(h)}</option>)}
                </select>
              </Field>
            </div>
          </div>
        )}

        <div className="form__row">
          <Field label="Jugadores (opcional)" name="players" type="number" min="1" max="20" value={form.players} onChange={onChange} error={fieldErrors.players} />
        </div>
        <Field label="Notas (opcional)" name="notes" error={fieldErrors.notes}>
          <textarea id="field-notes" name="notes" rows="3" maxLength="200" value={form.notes} onChange={onChange} placeholder="Ej: traemos pelota, necesitamos pecheras..." />
        </Field>

        {court && hours > 0 && (
          <div className="summary">
            <span>{hours} h × {formatPrice(court.pricePerHour)}</span>
            <strong>Total: {formatPrice(hours * court.pricePerHour)}</strong>
          </div>
        )}

        <div className="btn-row">
          <button className="btn btn--primary" disabled={submitting}>
            {submitting ? 'Guardando...' : isEdit ? 'Guardar cambios' : 'Confirmar reserva'}
          </button>
          <Link to={isEdit ? `/reservations/${id}` : '/courts'} className="btn btn--ghost">Cancelar</Link>
        </div>
      </form>
    </section>
  );
}
