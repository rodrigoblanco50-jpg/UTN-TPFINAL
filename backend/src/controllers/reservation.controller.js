import { matchedData } from 'express-validator';
import * as reservationService from '../services/reservation.service.js';
import { sendSuccess } from '../utils/response.js';

// El usuario SIEMPRE sale del token (req.user), nunca del body.

export async function listMine(req, res) {
  const items = await reservationService.listMine(req.user._id, matchedData(req, { locations: ['query'] }));
  sendSuccess(res, { message: `${items.length} reserva(s)`, data: items });
}

export async function listAll(req, res) {
  const items = await reservationService.listAll(matchedData(req, { locations: ['query'] }));
  sendSuccess(res, { message: `${items.length} reserva(s)`, data: items });
}

export async function getOne(req, res) {
  const reservation = await reservationService.getReservation(req.params.id, req.user);
  sendSuccess(res, { data: reservation });
}

export async function create(req, res) {
  const reservation = await reservationService.createReservation(
    matchedData(req, { locations: ['body'] }),
    req.user._id,
  );
  sendSuccess(res, { status: 201, message: 'Reserva creada', data: reservation });
}

export async function update(req, res) {
  const reservation = await reservationService.updateReservation(
    req.params.id,
    matchedData(req, { locations: ['body'] }),
    req.user,
  );
  sendSuccess(res, { message: 'Reserva actualizada', data: reservation });
}

export async function cancel(req, res) {
  const reservation = await reservationService.cancelReservation(req.params.id, req.user);
  sendSuccess(res, { message: 'Reserva cancelada', data: reservation });
}

export async function remove(req, res) {
  await reservationService.deleteReservation(req.params.id, req.user);
  sendSuccess(res, { message: 'Reserva eliminada' });
}
