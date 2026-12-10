import { courtRepository } from '../repositories/court.repository.js';
import { reservationRepository } from '../repositories/reservation.repository.js';
import { AppError } from '../utils/AppError.js';
import { nowInAppTz } from '../utils/dates.js';

// Escapa caracteres especiales para usar el texto del usuario dentro de una RegExp
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// ---------- Listado con filtros opcionales ----------
export function listCourts({ type, surface, format, active, q } = {}) {
  const filter = {};
  if (type) filter.type = type;
  if (surface) filter.surface = surface;
  if (format) filter.format = format;
  if (active !== undefined) filter.isActive = active;
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ name: rx }, { address: rx }];
  }
  return courtRepository.findAll(filter);
}

export async function getCourt(id) {
  const court = await courtRepository.findById(id);
  if (!court) throw AppError.notFound('Cancha no encontrada');
  return court;
}

// ---------- Alta (solo admin, lo garantiza la ruta) ----------
export function createCourt(data, adminId) {
  assertValidHours(data.openingHour, data.closingHour);
  return courtRepository.create({ ...data, createdBy: adminId });
}

// ---------- Edición ----------
export async function updateCourt(id, data) {
  const court = await getCourt(id);
  // Validamos el horario combinando lo nuevo con lo que ya tenía
  assertValidHours(data.openingHour ?? court.openingHour, data.closingHour ?? court.closingHour);
  return courtRepository.updateById(id, data);
}

// ---------- Baja ----------
export async function deleteCourt(id) {
  await getCourt(id);
  const hasFuture = await reservationRepository.existsFutureForCourt(id, nowInAppTz().date);
  if (hasFuture) {
    throw AppError.conflict('La cancha tiene reservas futuras confirmadas. Desactivala en lugar de borrarla.');
  }
  await courtRepository.deleteById(id);
}

// ---------- Disponibilidad de un día (público) ----------
export async function getAvailability(id, date) {
  const court = await getCourt(id);
  const busy = await reservationRepository.findBusySlots(id, date);
  return {
    date,
    openingHour: court.openingHour,
    closingHour: court.closingHour,
    busy, // [{ startHour, endHour }]
  };
}

function assertValidHours(opening, closing) {
  if (opening >= closing) {
    throw AppError.badRequest('El horario de cierre debe ser posterior al de apertura', [
      { field: 'closingHour', msg: 'Debe ser mayor que openingHour' },
    ]);
  }
}
