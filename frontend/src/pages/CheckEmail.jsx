import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { authApi } from '../api/auth';
import Alert from '../components/Alert';
import { getErrorMessage } from '../utils/errors';

// Pantalla "Revisá tu mail" que se muestra después del registro
export default function CheckEmail() {
  const [params] = useSearchParams();
  const email = params.get('email') || '';
  const [status, setStatus] = useState({ type: '', text: '' });
  const [sending, setSending] = useState(false);

  const resend = async () => {
    setSending(true);
    try {
      const res = await authApi.resendVerification(email);
      setStatus({ type: 'success', text: res.message });
    } catch (err) {
      setStatus({ type: 'error', text: getErrorMessage(err) });
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="auth-page">
      <div className="card auth-card text-center">
        <div className="big-icon" aria-hidden="true">📬</div>
        <h1>Revisá tu email</h1>
        <p>
          Te enviamos un link de activación{email && <> a <b>{email}</b></>}.
          Abrilo para activar tu cuenta y poder ingresar.
        </p>
        <p className="muted">El link vence en 24 horas. Si no lo ves, revisá la carpeta de spam.</p>

        <Alert type={status.type}>{status.text}</Alert>

        {email && (
          <button className="btn btn--ghost btn--block" onClick={resend} disabled={sending}>
            {sending ? 'Enviando...' : 'Reenviar mail'}
          </button>
        )}
        <Link to="/login" className="btn btn--primary btn--block">Ir a ingresar</Link>
      </div>
    </section>
  );
}
