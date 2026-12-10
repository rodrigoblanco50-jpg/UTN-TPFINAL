import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { authApi } from '../api/auth';
import Loader from '../components/Loader';
import { getErrorMessage } from '../utils/errors';

// Página a la que lleva el link del mail: /verify/:token
export default function VerifyEmail() {
  const { token } = useParams();
  const [state, setState] = useState({ loading: true, ok: false, message: '' });
  // En desarrollo React (StrictMode) ejecuta los efectos 2 veces; el token es de un
  // solo uso, así que con este ref garantizamos que se llame a la API una única vez.
  const called = useRef(false);

  useEffect(() => {
    if (called.current) return;
    called.current = true;
    authApi
      .verify(token)
      .then((res) => setState({ loading: false, ok: true, message: res.message }))
      .catch((err) => setState({ loading: false, ok: false, message: getErrorMessage(err) }));
  }, [token]);

  return (
    <section className="auth-page">
      <div className="card auth-card text-center">
        {state.loading ? (
          <Loader text="Verificando tu cuenta..." />
        ) : (
          <>
            <div className="big-icon" aria-hidden="true">{state.ok ? '✅' : '⚠️'}</div>
            <h1>{state.ok ? '¡Cuenta activada!' : 'No pudimos verificar tu cuenta'}</h1>
            <p className="muted">{state.message}</p>
            {state.ok ? (
              <Link to="/login" className="btn btn--primary btn--block">Ingresar</Link>
            ) : (
              <>
                <p className="muted">Podés pedir un link nuevo desde la pantalla de ingreso.</p>
                <Link to="/login" className="btn btn--ghost btn--block">Volver</Link>
              </>
            )}
          </>
        )}
      </div>
    </section>
  );
}
