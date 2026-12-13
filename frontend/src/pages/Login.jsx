import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Field from '../components/Field';
import Alert from '../components/Alert';
import { getErrorMessage, getFieldErrors } from '../utils/errors';

export default function Login() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  // a dónde volver después del login (con la query, ej: la cancha y el horario elegidos)
  const fromLoc = location.state?.from;
  const from = fromLoc?.pathname ? fromLoc.pathname + (fromLoc.search || '') : '/courts';

  const [form, setForm] = useState({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState(null); // { message, notVerified }
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) return <Navigate to={from} replace />;

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    setSubmitting(true);
    try {
      await login(form);
      navigate(from, { replace: true });
    } catch (err) {
      // 403 = la cuenta existe pero no verificó el email
      setError({ message: getErrorMessage(err), notVerified: err.response?.status === 403 });
      setFieldErrors(getFieldErrors(err));
      setSubmitting(false);
    }
  };

  return (
    <section className="auth-page">
      <form className="card auth-card" onSubmit={onSubmit} noValidate>
        <h1>Ingresar</h1>
        <p className="muted">Bienvenido de vuelta 👋</p>

        {error && (
          <Alert type="error">
            {error.message}
            {error.notVerified && (
              <> · <Link to={`/check-email?email=${encodeURIComponent(form.email)}`}>Reenviar mail</Link></>
            )}
          </Alert>
        )}

        <Field label="Email" name="email" type="email" value={form.email} onChange={onChange} error={fieldErrors.email} autoComplete="email" required />
        <Field label="Contraseña" name="password" type="password" value={form.password} onChange={onChange} error={fieldErrors.password} autoComplete="current-password" required />

        <button className="btn btn--primary btn--block" disabled={submitting}>
          {submitting ? 'Ingresando...' : 'Ingresar'}
        </button>
        <p className="auth-card__footer">¿No tenés cuenta? <Link to="/register">Registrate</Link></p>
      </form>
    </section>
  );
}
