import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { courtsApi } from '../api/courts';
import { getErrorMessage, getFieldErrors } from '../utils/errors';
import Field from '../components/Field';
import Alert from '../components/Alert';
import Loader from '../components/Loader';

const EMPTY = {
  name: '', address: '', type: 'indoor', surface: 'parquet', format: '5x5',
  pricePerHour: '', openingHour: 8, closingHour: 23, imageUrl: '', isActive: true,
};

// Sirve para crear (/courts/new) y editar (/courts/:id/edit). Solo admin.
export default function CourtForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  // En modo edición, precargamos los datos actuales de la cancha
  useEffect(() => {
    if (!isEdit) return;
    courtsApi
      .get(id)
      .then((res) => {
        const c = res.data;
        setForm({
          name: c.name, address: c.address, type: c.type, surface: c.surface, format: c.format,
          pricePerHour: c.pricePerHour, openingHour: c.openingHour, closingHour: c.closingHour,
          imageUrl: c.imageUrl || '', isActive: c.isActive,
        });
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setFieldErrors({});
    const payload = {
      ...form,
      pricePerHour: Number(form.pricePerHour),
      openingHour: Number(form.openingHour),
      closingHour: Number(form.closingHour),
      imageUrl: form.imageUrl.trim(),
    };
    try {
      const res = isEdit ? await courtsApi.update(id, payload) : await courtsApi.create(payload);
      navigate(`/courts/${res.data._id}`);
    } catch (err) {
      setError(getErrorMessage(err));
      setFieldErrors(getFieldErrors(err));
      setSubmitting(false);
    }
  };

  if (loading) return <Loader />;

  const hourOptions = (from, to) =>
    Array.from({ length: to - from + 1 }, (_, i) => from + i).map((h) => (
      <option key={h} value={h}>{String(h).padStart(2, '0')}:00</option>
    ));

  return (
    <section className="container page page--narrow">
      <Link to={isEdit ? `/courts/${id}` : '/courts'} className="back-link">← Volver</Link>
      <form className="card form" onSubmit={onSubmit} noValidate>
        <h1>{isEdit ? 'Editar cancha' : 'Nueva cancha'}</h1>
        <Alert type="error">{error}</Alert>

        <Field label="Nombre" name="name" value={form.name} onChange={onChange} error={fieldErrors.name} placeholder="Club Norte – Cancha 1" required />
        <Field label="Dirección" name="address" value={form.address} onChange={onChange} error={fieldErrors.address} placeholder="Av. Siempreviva 742, CABA" required />

        <div className="form__row">
          <Field label="Tipo" name="type" error={fieldErrors.type}>
            <select id="field-type" name="type" value={form.type} onChange={onChange}>
              <option value="indoor">Techada</option>
              <option value="outdoor">Descubierta</option>
            </select>
          </Field>
          <Field label="Superficie" name="surface" error={fieldErrors.surface}>
            <select id="field-surface" name="surface" value={form.surface} onChange={onChange}>
              <option value="parquet">Parquet</option>
              <option value="cemento">Cemento</option>
              <option value="sintetico">Sintético</option>
            </select>
          </Field>
          <Field label="Formato" name="format" error={fieldErrors.format}>
            <select id="field-format" name="format" value={form.format} onChange={onChange}>
              <option value="5x5">5x5 · Completa</option>
              <option value="3x3">3x3 · Media cancha</option>
            </select>
          </Field>
        </div>

        <div className="form__row">
          <Field label="Precio por hora ($)" name="pricePerHour" type="number" min="0" step="100" value={form.pricePerHour} onChange={onChange} error={fieldErrors.pricePerHour} required />
          <Field label="Abre" name="openingHour" error={fieldErrors.openingHour}>
            <select id="field-openingHour" name="openingHour" value={form.openingHour} onChange={onChange}>{hourOptions(0, 23)}</select>
          </Field>
          <Field label="Cierra" name="closingHour" error={fieldErrors.closingHour}>
            <select id="field-closingHour" name="closingHour" value={form.closingHour} onChange={onChange}>{hourOptions(1, 24)}</select>
          </Field>
        </div>

        <Field label="URL de imagen (opcional)" name="imageUrl" type="url" value={form.imageUrl} onChange={onChange} error={fieldErrors.imageUrl} placeholder="https://..." />

        <label className="checkbox">
          <input type="checkbox" name="isActive" checked={form.isActive} onChange={onChange} />
          Disponible para reservas
        </label>

        <div className="btn-row">
          <button className="btn btn--primary" disabled={submitting}>
            {submitting ? 'Guardando...' : isEdit ? 'Guardar cambios' : 'Crear cancha'}
          </button>
          <Link to={isEdit ? `/courts/${id}` : '/courts'} className="btn btn--ghost">Cancelar</Link>
        </div>
      </form>
    </section>
  );
}
