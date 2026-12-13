import { reservationRepository } from '../repositories/reservation.repository.js';
import { courtRepository } from '../repositories/court.repository.js';
import { AppError } from '../utils/AppError.js';
import { addDays, hasStarted, nowInAppTz } from '../utils/dates.js';

const MIN_HOURS = 1;
const MAX_HOURS = 4;
const MAX_DAYS_AHEAD = 60; // no se puede reservar con más de 60 días de anticipación
export const CASH_DISCOUNT = 0.1; // 10% de descuento pagando en efectivo

// ---------- Listados ----------
export function listMine(userId, { status } = {}) {
  return reservationRepository.findByUser(userId, status ? { status } : {});
}

// Solo admin (lo garantiza la ruta)
export function listAll({ status, date } = {}) {
  const filter = {};
  if (status) filter.status = status;
  if (date) filter.date = date;
  return reservationRepository.findAll(filter);
}

// ---------- Detalle: el dueño o un admin ----------
export async function getReservation(id, user) {
  const reservation = await findOrFail(id);
  if (!isOwner(reservation, user) && user.role !== 'admin') {
    throw AppError.forbidden('No podés ver una reserva de otro usuario');
  }
  return reservation;
}

// ---------- Alta ----------
export async function createReservation(data, userId) {
  const { court, basePrice } = await validateBooking(data);
  return reservationRepository.create({
    ...data, court: court._id, user: userId, ...applyPayment(basePrice, data.paymentMethod),
  });
}

// ---------- Edición (solo el dueño) ----------
export async function updateReservation(id, data, user) {
  const reservation = await findOrFail(id);
  assertOwner(reservation, user);
  assertModifiable(reservation);

  // Combinamos lo existente con lo nuevo y re-validamos todo (horario, superposición, precio)
  const merged = {
    court: data.court ?? reservation.court?._id,
    date: data.date ?? reservation.date,
    startHour: data.startHour ?? reservation.startHour,
    endHour: data.endHour ?? reservation.endHour,
  };
  const { court, basePrice } = await validateBooking(merged, id);
  const paymentMethod = data.paymentMethod ?? reservation.paymentMethod;
  return reservationRepository.updateById(id, {
    ...data, court: court._id, ...applyPayment(basePrice, paymentMethod),
  });
}

// ---------- Cancelación (solo el dueño): conserva el historial ----------
export async function cancelReservation(id, user) {
  const reservation = await findOrFail(id);
  assertOwner(reservation, user);
  assertModifiable(reservation);
  return reservationRepository.updateById(id, { status: 'cancelled' });
}

// ---------- Baja definitiva (solo el dueño) ----------
export async function deleteReservation(id, user) {
  const reservation = await findOrFail(id);
  assertOwner(reservation, user);
  await reservationRepository.deleteById(id);
}

// ================= Reglas de negocio =================

// Valida un turno y calcula el precio de lista (horas x precio por hora). excludeId: al editar, no chocar consigo misma.
async function validateBooking({ court: courtId, date, startHour, endHour }, excludeId) {
  const court = await courtRepository.findById(courtId);
  if (!court) throw AppError.notFound('Cancha no encontrada');
  if (!court.isActive) throw AppError.badRequest('La cancha no está disponible para reservas');

  const hours = endHour - startHour;
  if (hours < MIN_HOURS || hours > MAX_HOURS) {
    throw AppError.badRequest(`La reserva debe durar entre ${MIN_HOURS} y ${MAX_HOURS} horas`);
  }
  if (startHour < court.openingHour || endHour > court.closingHour) {
    throw AppError.badRequest(`La cancha atiende de ${court.openingHour} a ${court.closingHour} hs`);
  }
  if (hasStarted(date, startHour)) {
    throw AppError.badRequest('No se puede reservar un horario que ya pasó');
  }
  if (date > addDays(nowInAppTz().date, MAX_DAYS_AHEAD)) {
    throw AppError.badRequest(`Se puede reservar con hasta ${MAX_DAYS_AHEAD} días de anticipación`);
  }

  const overlap = await reservationRepository.findOverlapping({ court: court._id, date, startHour, endHour, excludeId });
  if (overlap) {
    throw AppError.conflict(`La cancha ya está reservada entre ${overlap.startHour} y ${overlap.endHour} hs ese día`);
  }

  return { court, basePrice: hours * court.pricePerHour };
}

// Aplica el método de pago: en efectivo se descuenta un 10% (redondeado a pesos enteros).
// Si la cancha es gratis (precio 0) no hace falta elegir método de pago.
export function applyPayment(basePrice, paymentMethod) {
  if (basePrice > 0 && !paymentMethod) {
    throw AppError.badRequest('Elegí el método de pago: efectivo o transferencia');
  }
  const discount = paymentMethod === 'cash' ? Math.round(basePrice * CASH_DISCOUNT) : 0;
  return { discount, totalPrice: basePrice - discount };
}

async function findOrFail(id) {
  const reservation = await reservationRepository.findById(id);
  if (!reservation) throw AppError.notFound('Reserva no encontrada');
  return reservation;
}

// reservation.user viene "populado", por eso comparamos su _id
function isOwner(reservation, user) {
  return reservation.user?._id.equals(user._id);
}

function assertOwner(reservation, user) {
  if (!isOwner(reservation, user)) throw AppError.forbidden('Solo podés modificar tus propias reservas');
}

function assertModifiable(reservation) {
  if (reservation.status === 'cancelled') throw AppError.badRequest('La reserva está cancelada');
  if (hasStarted(reservation.date, reservation.startHour)) {
    throw AppError.badRequest('No se puede modificar una reserva que ya empezó o pasó');
  }
}
