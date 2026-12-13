// Lógica de selección de horarios en la grilla de disponibilidad (la usan el detalle
// de la cancha y el formulario de reserva).
// 1er click = elige esa hora (1 h). Click en una hora posterior = extiende el turno hasta ahí
// (máx. maxHours y sin pisar horas ocupadas). Click en la única hora elegida = la deselecciona.
export function nextSelection(selected, h, isFree, maxHours = 4) {
  if (selected) {
    const { start, end } = selected;
    if (h === start && end === start + 1) return null;
    if (h >= start && h < start + maxHours) {
      const range = Array.from({ length: h - start + 1 }, (_, i) => start + i);
      if (range.every(isFree)) return { start, end: h + 1 };
    }
  }
  return { start: h, end: h + 1 };
}
