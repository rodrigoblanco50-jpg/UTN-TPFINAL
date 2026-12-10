import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { isAuthenticated, user } = useAuth();

  return (
    <>
      <section className="hero">
        <div className="container hero__inner">
          <p className="hero__kicker">🏀 Reservas online</p>
          <h1>
            Tu próxima pickup, <span>a dos clicks.</span>
          </h1>
          <p className="hero__text">
            Encontrá canchas de básquet techadas o al aire libre, mirá la disponibilidad en
            tiempo real y reservá tu horario sin llamadas ni mensajes.
          </p>
          <div className="hero__actions">
            <Link to="/courts" className="btn btn--primary btn--lg">Ver canchas</Link>
            {isAuthenticated ? (
              <Link to="/reservations" className="btn btn--light btn--lg">Mis reservas</Link>
            ) : (
              <Link to="/register" className="btn btn--light btn--lg">Crear cuenta</Link>
            )}
          </div>
          {isAuthenticated && <p className="hero__hello">Hola, {user.name} 👋</p>}
        </div>
      </section>

      <section className="container features">
        <article className="feature">
          <span aria-hidden="true">🔎</span>
          <h3>Elegí tu cancha</h3>
          <p>Filtrá por formato 3x3 o 5x5, techada o descubierta, y compará precios.</p>
        </article>
        <article className="feature">
          <span aria-hidden="true">🗓️</span>
          <h3>Mirá los horarios libres</h3>
          <p>Ves los turnos ocupados del día y el sistema evita reservas superpuestas.</p>
        </article>
        <article className="feature">
          <span aria-hidden="true">✅</span>
          <h3>Gestioná tus reservas</h3>
          <p>Editá el horario, cancelá o eliminá tus reservas cuando lo necesites.</p>
        </article>
      </section>
    </>
  );
}
