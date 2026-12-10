import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [open, setOpen] = useState(false); // menú hamburguesa en mobile
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link to="/" className="navbar__brand" onClick={() => setOpen(false)}>
          <img src="/favicon.svg" alt="" width="28" height="28" />
          <span>Canchas<b>Basket</b></span>
        </Link>

        <button
          className="navbar__toggle"
          aria-label="Abrir menú"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <span /><span /><span />
        </button>

        {/* Cualquier click dentro del menú (en un link o en Salir) lo cierra en mobile */}
        <nav className={`navbar__menu ${open ? 'is-open' : ''}`} onClick={() => setOpen(false)}>
          <NavLink to="/courts">Canchas</NavLink>
          {isAuthenticated && <NavLink to="/reservations">Mis reservas</NavLink>}
          {isAdmin && <NavLink to="/admin/reservations">Todas las reservas</NavLink>}

          {isAuthenticated ? (
            <div className="navbar__user">
              <span className="navbar__name" title={user.email}>
                {user.name} {isAdmin && <span className="badge badge--admin">admin</span>}
              </span>
              <button className="btn btn--ghost btn--sm" onClick={handleLogout}>Salir</button>
            </div>
          ) : (
            <div className="navbar__user">
              <NavLink to="/login">Ingresar</NavLink>
              <Link to="/register" className="btn btn--primary btn--sm">Crear cuenta</Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
