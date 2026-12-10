import { useState } from 'react';
import { Link } from 'react-router-dom';
import { reservationsApi } from '../api/reservations';
import { useAsync } from '../utils/useAsync';
import { hasStarted } from '../utils/format';
import ReservationCard from '../components/ReservationCard';
import Loader from '../components/Loader';
import Alert from '../components/Alert';

// Pestañas: se filtra en el cliente sobre la lista completa del usuario
const TABS = {
  upcoming: { label: 'Próximas', test: (r) => r.status === 'confirmed' && !hasStarted(r.date, r.startHour) },
  past: { label: 'Finalizadas', test: (r) => r.status === 'confirmed' && hasStarted(r.date, r.startHour) },
  cancelled: { label: 'Canceladas', test: (r) => r.status === 'cancelled' },
};

export default function MyReservations() {
  const [tab, setTab] = useState('upcoming');
  const { data, loading, error, reload } = useAsync(() => reservationsApi.mine(), []);

  const list = (data || []).filter(TABS[tab].test);
  // Las finalizadas y canceladas se muestran de la más reciente a la más vieja
  if (tab !== 'upcoming') list.reverse();

  return (
    <section className="container page">
      <div className="page__header">
        <div>
          <h1>Mis reservas</h1>
          <p className="muted">Consultá, editá o cancelá tus turnos.</p>
        </div>
        <Link to="/reservations/new" className="btn btn--primary">+ Nueva reserva</Link>
      </div>

      <div className="tabs" role="tablist">
        {Object.entries(TABS).map(([key, t]) => (
          <button
            key={key}
            role="tab"
            aria-selected={tab === key}
            className={`tab ${tab === key ? 'is-active' : ''}`}
            onClick={() => setTab(key)}
          >
            {t.label} <span className="tab__count">{(data || []).filter(t.test).length}</span>
          </button>
        ))}
      </div>

      {loading && <Loader />}
      {error && <Alert type="error" onRetry={reload}>{error}</Alert>}
      {!loading && !error && list.length === 0 && (
        <div className="empty">
          <span aria-hidden="true">🗓️</span>
          <p>No tenés reservas {TABS[tab].label.toLowerCase()}.</p>
          {tab === 'upcoming' && <Link to="/courts" className="btn btn--primary">Buscar cancha</Link>}
        </div>
      )}
      <div className="list">
        {!loading && list.map((r) => <ReservationCard key={r._id} reservation={r} />)}
      </div>
    </section>
  );
}
