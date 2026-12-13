import { Outlet } from 'react-router-dom';

// Layout de rutas: pone la foto de fondo (ver .photo-bg en index.css) detrás de la página que se renderice adentro.
// Se usa en Canchas, Detalle de cancha y Reservar.
export default function PhotoBackground() {
  return (
    <div className="photo-bg">
      <Outlet />
    </div>
  );
}
