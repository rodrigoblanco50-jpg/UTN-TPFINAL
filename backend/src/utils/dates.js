import { env } from '../config/env.js';

// El servidor (Render) corre en UTC, pero las canchas están en Argentina.
// Calculamos "hoy" y "la hora actual" en la zona horaria de la app.
const formatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: env.timezone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  hourCycle: 'h23',
});

// -> { date: '2026-12-10', hour: 18 }
export function nowInAppTz() {
  const p = Object.fromEntries(formatter.formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) };
}

// Suma días a una fecha "YYYY-MM-DD"
export function addDays(dateStr, days) {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

// ¿El turno ya empezó o pasó? (los strings YYYY-MM-DD se pueden comparar directo)
export function hasStarted(date, startHour) {
  const now = nowInAppTz();
  return date < now.date || (date === now.date && startHour <= now.hour);
}
