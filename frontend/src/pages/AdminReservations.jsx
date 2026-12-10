import { useState } from 'react';
import { reservationsApi } from '../api/reservations';
import { useAsync } from '../utils/useAsync';
import ReservationCard from '../components/ReservationCard';
import Loader from '../components/Loader';
import Alert from '../components/Alert';

// Solo admin: todas las reservas, con filtros por fecha y estado (los aplica la API)
export default function AdminReservations() {
  const [filters, setFilters] = useState({ date: '', status: '' });
  const params = {
    ...(filters.date && { date: filters.date }),
    ...(filters.status && { status: filters.status }),
  };
  const { data, loading, error, reload } = useAsync(() => reservationsApi.all(params), [filters.date, filters.status]);

  const onChange = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  return (
    <section className="container page">
      <div className="page__header">
        <div>
          <h1>Todas las reservas</h1>
          <p className="muted">Vista de administración.</p>
        </div>
      </div>

      <div className="filters card">
        <input type="date" name="date" value={filters.date} onChange={onChange} aria-label="Fecha" />
        <select name="status" value={filters.status} onChange={onChange} aria-label="Estado">
          <option value="">Todos los estados</option>
          <option value="confirmed">Confirmadas</option>
          <option value="cancelled">Canceladas</option>
        </select>
        {(filters.date || filters.status) && (
          <button className="btn btn--ghost btn--sm" onClick={() => setFilters({ date: '', status: '' })}>Limpiar</button>
        )}
      </div>

      {loading && <Loader />}
      {error && <Alert type="error" onRetry={reload}>{error}</Alert>}
      {!loading && !error && data.length === 0 && (
        <div className="empty"><span aria-hidden="true">🗂️</span><p>No hay reservas con esos filtros.</p></div>
      )}
      <div className="list">
        {!loading && data?.map((r) => <ReservationCard key={r._id} reservation={r} showUser />)}
      </div>
    </section>
  );
}
