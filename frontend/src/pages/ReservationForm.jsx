import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { courtsApi } from '../api/courts';
import { reservationsApi } from '../api/reservations';
import { useAuth } from '../context/AuthContext';
import { useAsync } from '../utils/useAsync';
import { getErrorMessage, getFieldErrors } from '../utils/errors';
import { CASH_DISCOUNT, LABELS, formatDate, formatHour, formatPrice, formatRange, priceWithPayment, todayStr } from '../utils/format';
import { nextSelection } from '../utils/slots';
import Field from '../components/Field';
import Alert from '../components/Alert';
import Loader from '../components/Loader';
import AvailabilityGrid from '../components/AvailabilityGrid';

const MAX_HOURS = 4;
const PHONE_PREFIX = '+54';

// Hora de la URL (?start=17&end=18) -> número, o '' si no viene o no es válida
const hourParam = (v) => (v !== null && /^\d{1,2}$/.test(v) ? Number(v) : '');

// Crear (/reservations/new?court=..&date=..&start=..&end=..) y editar (/reservations/:id/edit)
export default function ReservationForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  // Nombre y apellido se sugieren a partir del nombre de la cuenta; el email es el de la cuenta
  const [firstName = '', ...rest] = (user?.name || '').trim().split(/\s+/);
  const [form, setForm] = useState(() => {
    const start = hourParam(params.get('start'));
    const end = hourParam(params.get('end'));
    const validRange = start !== '' && end !== '' && end > start && end - start <= MAX_HOURS;
    return {
      court: params.get('court') || '',
      date: params.get('date') && params.get('date') >= todayStr() ? params.get('date') : todayStr(),
      startHour: validRange ? start : '',
      endHour: validRange ? end : '',
      firstName,
      lastName: rest.join(' '),
      phone: '',
      email: user?.email || '',
      paymentMethod: '',
      notes: '',
    };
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
        // Las reservas hechas antes de agregar los datos de contacto no los tienen:
        // en ese caso se sugieren los de la cuenta, igual que al crear
        setForm((prev) => ({
          court: r.court?._id || '', date: r.date, startHour: r.startHour, endHour: r.endHour,
          firstName: r.firstName ?? prev.firstName, lastName: r.lastName ?? prev.lastName,
          // el prefijo se muestra aparte, así que lo sacamos del valor guardado
          phone: (r.phone ?? '').replace(PHONE_PREFIX, '').trim(),
          email: r.email ?? prev.email, paymentMethod: r.paymentMethod ?? '', notes: r.notes ?? '',
        }));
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
  const selected = hours > 0 ? { start, end } : null;
  // Si el horario que vino de la URL ya está ocupado, se avisa (el backend igual lo rechazaría)
  const selectionTaken = selected && !availability.loading && Array.from({ length: hours }, (_, i) => start + i).some((h) => !isFree(h));

  const basePrice = court ? hours * court.pricePerHour : 0;
  const { discount, total } = priceWithPayment(basePrice, form.paymentMethod);
  const isPaid = basePrice > 0; // en canchas gratis no se elige método de pago

  // Click en la grilla (misma lógica que en el detalle de la cancha)
  const pickSlot = (h) => {
    const next = nextSelection(selected, h, isFree, MAX_HOURS);
    setForm({ ...form, startHour: next ? next.start : '', endHour: next ? next.end : '' });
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
    if (!form.court || !selected) return setError('Elegí una cancha, una fecha y un horario.');
    if (isPaid && !form.paymentMethod) return setError('Elegí cómo vas a pagar: efectivo o transferencia.');

    setSubmitting(true);
    const payload = {
      court: form.court,
      date: form.date,
      startHour: start,
      endHour: end,
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      phone: `${PHONE_PREFIX} ${form.phone.trim()}`,
      email: form.email.trim(),
      ...(isPaid && { paymentMethod: form.paymentMethod }),
      notes: form.notes.trim(),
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

  const showSummary = Boolean(court && selected);

  return (
    <section className="container page">
      <Link to={isEdit ? `/reservations/${id}` : '/courts'} className="back-link">← Volver</Link>

      <form className={`booking ${showSummary ? 'booking--with-summary' : ''}`} onSubmit={onSubmit} noValidate>
        {/* ---------- Columna izquierda: cancha, fecha, horario y datos del jugador ---------- */}
        <div className="card form">
          <h1>{isEdit ? 'Editar reserva' : 'Nueva reserva'}</h1>
          {courts.error && <Alert type="error" onRetry={courts.reload}>{courts.error}</Alert>}
          {!showSummary && <Alert type="error">{error}</Alert>}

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
                  selected={selected}
                  onPick={pickSlot}
                />
              )}
              {selectionTaken && <Alert type="error">Ese horario ya está ocupado. Elegí otro en la grilla.</Alert>}

              <div className="form__row">
                <Field label="Desde" name="startHour" error={fieldErrors.startHour}>
                  <select id="field-startHour" name="startHour" value={form.startHour} onChange={(e) => setForm({ ...form, startHour: e.target.value, endHour: e.target.value === '' ? '' : Number(e.target.value) + 1 })}>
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

          <p className="label">Datos del jugador</p>
          <div className="form__row">
            <Field label="Nombre" name="firstName" value={form.firstName} onChange={onChange} error={fieldErrors.firstName} maxLength="50" autoComplete="given-name" required />
            <Field label="Apellido" name="lastName" value={form.lastName} onChange={onChange} error={fieldErrors.lastName} maxLength="50" autoComplete="family-name" required />
          </div>
          <Field label="Notas (opcional)" name="notes" error={fieldErrors.notes}>
            <textarea id="field-notes" name="notes" rows="3" maxLength="200" value={form.notes} onChange={onChange} placeholder="Ej: traemos pelota, necesitamos pecheras..." />
          </Field>

          {!showSummary && (
            <div className="btn-row">
              <Link to={isEdit ? `/reservations/${id}` : '/courts'} className="btn btn--ghost">Cancelar</Link>
            </div>
          )}
        </div>

        {/* ---------- Columna derecha: aparece al elegir horario. Resumen, contacto y pago ---------- */}
        {showSummary && (
          <aside className="checkout" aria-label="Tu reserva">
            <h2 className="checkout__title">Tu reserva</h2>
            <dl className="checkout__rows">
              <div><dt>Cancha</dt><dd>{court.name}</dd></div>
              <div><dt>Día</dt><dd className="capitalize">{formatDate(form.date)}</dd></div>
              <div><dt>Horario</dt><dd>{formatRange(start, end)}</dd></div>
              {isPaid && <div className="checkout__sep"><dt>{hours} h × {formatPrice(court.pricePerHour)}</dt><dd>{formatPrice(basePrice)}</dd></div>}
              {discount > 0 && <div className="checkout__discount"><dt>Descuento efectivo</dt><dd>− {formatPrice(discount)}</dd></div>}
              <div className="checkout__total"><dt>Total</dt><dd>{formatPrice(total)}</dd></div>
            </dl>

            {isPaid && (<>
            <p className="checkout__label">Método de pago</p>
            <div className="pay-options" role="radiogroup" aria-label="Método de pago">
              {['cash', 'transfer'].map((m) => (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={form.paymentMethod === m}
                  className={`pay-option ${form.paymentMethod === m ? 'is-active' : ''}`}
                  onClick={() => { setForm({ ...form, paymentMethod: m }); setError(''); }}
                >
                  <span className="pay-option__icon" aria-hidden="true">{m === 'cash' ? '💵' : '🏦'}</span>
                  {LABELS.payment[m]}
                  {m === 'cash' && <span className="pay-option__tag">−{CASH_DISCOUNT * 100}%</span>}
                </button>
              ))}
            </div>
            {fieldErrors.paymentMethod && <p className="field__error">{fieldErrors.paymentMethod}</p>}

            <div className={`promo ${form.paymentMethod === 'cash' ? 'is-applied' : ''}`}>
              <span className="promo__tag">% Promo efectivo</span>
              {form.paymentMethod === 'cash' ? (
                <p>¡Listo! Pagando en efectivo en el lugar ahorrás <strong>{formatPrice(discount)}</strong>.</p>
              ) : (
                <p>Pagando en efectivo tenés un <strong>{CASH_DISCOUNT * 100}% de descuento</strong>: el turno te queda en <strong>{formatPrice(priceWithPayment(basePrice, 'cash').total)}</strong>.</p>
              )}
            </div>
            </>)}

            <p className="checkout__label">Datos de contacto</p>
            <Field label="Teléfono" name="phone" error={fieldErrors.phone}>
              <div className="phone-input">
                <span className="phone-input__prefix">AR {PHONE_PREFIX}</span>
                <input id="field-phone" name="phone" aria-invalid={Boolean(fieldErrors.phone)} type="tel" inputMode="tel" autoComplete="tel-national" placeholder="11 2345-6789" value={form.phone} onChange={onChange} maxLength="16" required />
              </div>
            </Field>
            <Field label="Email" name="email" type="email" value={form.email} onChange={onChange} error={fieldErrors.email} autoComplete="email" required />
            <p className="checkout__hint">Te contactamos a este teléfono o email por cualquier cambio en el turno.</p>

            <Alert type="error">{error}</Alert>
            <button className="btn btn--primary btn--block btn--lg" disabled={submitting || selectionTaken}>
              {submitting ? 'Guardando...' : isEdit ? 'Guardar cambios' : `Confirmar reserva · ${formatPrice(total)}`}
            </button>
            <Link to={isEdit ? `/reservations/${id}` : '/courts'} className="checkout__cancel">Cancelar</Link>
          </aside>
        )}
      </form>
    </section>
  );
}
