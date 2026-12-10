import { formatHour } from '../utils/format';

// Muestra cada hora del horario de la cancha como libre u ocupada.
// selected = { start, end } resalta el rango elegido; ignore = rango propio al editar.
export default function AvailabilityGrid({ openingHour, closingHour, busy = [], selected, ignore, onPick }) {
  const isBusy = (h) =>
    busy.some((b) => h >= b.startHour && h < b.endHour) &&
    !(ignore && h >= ignore.start && h < ignore.end);
  const isSelected = (h) => selected && h >= selected.start && h < selected.end;

  const hours = [];
  for (let h = openingHour; h < closingHour; h++) hours.push(h);

  return (
    <div>
      <ul className="slots" aria-label="Disponibilidad por hora">
        {hours.map((h) => {
          const taken = isBusy(h);
          return (
            <li key={h}>
              <button
                type="button"
                className={`slot ${taken ? 'slot--busy' : ''} ${isSelected(h) ? 'slot--selected' : ''}`}
                disabled={taken || !onPick}
                onClick={() => onPick?.(h)}
                title={taken ? 'Ocupado' : 'Libre'}
              >
                {formatHour(h)}
              </button>
            </li>
          );
        })}
      </ul>
      <div className="slots__legend">
        <span><i className="dot dot--free" /> Libre</span>
        <span><i className="dot dot--busy" /> Ocupado</span>
        {selected && <span><i className="dot dot--selected" /> Tu selección</span>}
      </div>
    </div>
  );
}
