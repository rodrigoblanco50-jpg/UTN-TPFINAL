import { useState } from 'react';

// Imagen de la cancha; si no tiene o falla la carga, muestra un fondo ilustrado
export default function CourtImage({ court, className = '' }) {
  const [failed, setFailed] = useState(false);
  const showImg = court.imageUrl && !failed;

  return (
    <div className={`court-image ${className}`}>
      {showImg ? (
        <img src={court.imageUrl} alt={court.name} loading="lazy" onError={() => setFailed(true)} />
      ) : (
        <div className="court-image__placeholder" aria-hidden="true">🏀</div>
      )}
    </div>
  );
}
