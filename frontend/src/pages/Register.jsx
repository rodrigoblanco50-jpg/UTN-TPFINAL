import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../api/auth';
import Field from '../components/Field';
import Alert from '../components/Alert';
import { getErrorMessage, getFieldErrors } from '../utils/errors';

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    // Validación rápida en el cliente (el backend vuelve a validar todo)
    if (form.password !== form.confirm) {
      setFieldErrors({ confirm: 'Las contraseñas no coinciden' });
      return;
    }
    setFieldErrors({});
    setSubmitting(true);
    try {
      const { name, email, password } = form;
      await authApi.register({ name, email, password });
      navigate(`/check-email?email=${encodeURIComponent(email)}`);
    } catch (err) {
      setError(getErrorMessage(err));
      setFieldErrors(getFieldErrors(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="auth-page">
      <form className="card auth-card" onSubmit={onSubmit} noValidate>
        <h1>Crear cuenta</h1>
        <p className="muted">Registrate para reservar canchas en segundos.</p>
        <Alert type="error">{error}</Alert>

        <Field label="Nombre" name="name" value={form.name} onChange={onChange} error={fieldErrors.name} autoComplete="name" required />
        <Field label="Email" name="email" type="email" value={form.email} onChange={onChange} error={fieldErrors.email} autoComplete="email" required />
        <Field
          label="Contraseña" name="password" type="password" value={form.password} onChange={onChange}
          error={fieldErrors.password} hint="Mínimo 8 caracteres, con letras y números" autoComplete="new-password" required
        />
        <Field label="Repetir contraseña" name="confirm" type="password" value={form.confirm} onChange={onChange} error={fieldErrors.confirm} autoComplete="new-password" required />

        <button className="btn btn--primary btn--block" disabled={submitting}>
          {submitting ? 'Creando cuenta...' : 'Crear cuenta'}
        </button>
        <p className="auth-card__footer">¿Ya tenés cuenta? <Link to="/login">Ingresá</Link></p>
      </form>
    </section>
  );
}
