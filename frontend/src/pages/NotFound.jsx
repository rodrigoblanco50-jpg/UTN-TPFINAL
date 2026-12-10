import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="container page empty">
      <span aria-hidden="true">🏀💨</span>
      <h1>404 · Tiro errado</h1>
      <p className="muted">La página que buscás no existe.</p>
      <Link to="/" className="btn btn--primary">Ir al inicio</Link>
    </section>
  );
}
