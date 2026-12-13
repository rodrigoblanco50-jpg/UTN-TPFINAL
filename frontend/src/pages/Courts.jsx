import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { courtsApi } from '../api/courts';
import { useAuth } from '../context/AuthContext';
import { useAsync } from '../utils/useAsync';
import CourtCard from '../components/CourtCard';
import Loader from '../components/Loader';
import Alert from '../components/Alert';

export default function Courts() {
  const { isAdmin } = useAuth();
  const [filters, setFilters] = useState({ q: '', type: '', format: '', onlyActive: false });
  const [debouncedQ, setDebouncedQ] = useState('');

  // Espera 350 ms después de tipear antes de buscar (evita una request por tecla)
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(filters.q.trim()), 350);
    return () => clearTimeout(t);
  }, [filters.q]);

  // Solo mandamos a la API los filtros con valor
  const params = {
    ...(debouncedQ && { q: debouncedQ }),
    ...(filters.type && { type: filters.type }),
    ...(filters.format && { format: filters.format }),
    ...(filters.onlyActive && { active: true }),
  };
  const key = JSON.stringify(params);
  const { data: courts, loading, error, reload } = useAsync(() => courtsApi.list(params), [key]);

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFilters({ ...filters, [name]: type === 'checkbox' ? checked : value });
  };

  return (
    // .courts-bg pone la foto de fondo detrás de toda la sección
    <div className="courts-bg">
      <section className="container page">
        <div className="page__header">
          <div>
            <h1>Canchas</h1>
            <p className="muted">Elegí dónde jugar y reservá tu horario.</p>
          </div>
          {isAdmin && <Link to="/courts/new" className="btn btn--primary">+ Nueva cancha</Link>}
        </div>

        <form className="filters card" onSubmit={(e) => e.preventDefault()} role="search">
          <input name="q" type="search" placeholder="Buscar por nombre o dirección..." value={filters.q} onChange={onChange} aria-label="Buscar" />
          <select name="type" value={filters.type} onChange={onChange} aria-label="Tipo">
            <option value="">Techada y descubierta</option>
            <option value="indoor">Techada</option>
            <option value="outdoor">Descubierta</option>
          </select>
          <select name="format" value={filters.format} onChange={onChange} aria-label="Formato">
            <option value="">Todos los formatos</option>
            <option value="3x3">3x3</option>
            <option value="5x5">5x5</option>
          </select>
          <label className="checkbox">
            <input type="checkbox" name="onlyActive" checked={filters.onlyActive} onChange={onChange} />
            Solo disponibles
          </label>
        </form>

        {loading && <Loader />}
        {error && <Alert type="error" onRetry={reload}>{error}</Alert>}
        {!loading && !error && courts.length === 0 && (
          <div className="empty">
            <span aria-hidden="true">🏀</span>
            <p>No encontramos canchas con esos filtros.</p>
          </div>
        )}
        {!loading && !error && courts.length > 0 && (
          <div className="court-list">
            {courts.map((c) => <CourtCard key={c._id} court={c} />)}
          </div>
        )}
      </section>
    </div>
  );
}
