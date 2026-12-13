// Textos en español para los valores que guarda la API
export const LABELS = {
  type: { indoor: 'Techada', outdoor: 'Descubierta' },
  surface: { parquet: 'Parquet', cemento: 'Cemento', sintetico: 'Sintético' },
  format: { '3x3': '3x3 · Media cancha', '5x5': '5x5 · Cancha completa' },
  status: { confirmed: 'Confirmada', cancelled: 'Cancelada' },
  payment: { cash: 'Efectivo', transfer: 'Transferencia' },
};

// Mismo descuento que aplica el backend (el precio final siempre lo calcula la API)
export const CASH_DISCOUNT = 0.1;
export function priceWithPayment(basePrice, paymentMethod) {
  const discount = paymentMethod === 'cash' ? Math.round(basePrice * CASH_DISCOUNT) : 0;
  return { discount, total: basePrice - discount };
}

const money = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 });
export const formatPrice = (n) => (n ? money.format(n) : 'Gratis'); // 0 o vacío -> "Gratis"

export const formatHour = (h) => `${String(h).padStart(2, '0')}:00`;
export const formatRange = (start, end) => `${formatHour(start)} – ${formatHour(end)}`;

// "2026-12-11" -> "vie 11 dic 2026" (se arma a mediodía para no correr de día por zona horaria)
export function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(`${dateStr}T12:00:00`).toLocaleDateString('es-AR', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
  });
}

// Fecha local de hoy en formato YYYY-MM-DD (para los <input type="date">)
export function todayStr(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// ¿El turno ya empezó? (misma regla que el backend)
export function hasStarted(date, startHour) {
  const today = todayStr();
  return date < today || (date === today && startHour <= new Date().getHours());
}
