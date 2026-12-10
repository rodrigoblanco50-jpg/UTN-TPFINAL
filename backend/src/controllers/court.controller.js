import { matchedData } from 'express-validator';
import * as courtService from '../services/court.service.js';
import { sendSuccess } from '../utils/response.js';

// matchedData() devuelve SOLO los campos que pasaron por los validators:
// así nadie puede colar campos extra (ej. createdBy) en el body.

export async function list(req, res) {
  const courts = await courtService.listCourts(matchedData(req, { locations: ['query'] }));
  sendSuccess(res, { message: `${courts.length} cancha(s)`, data: courts });
}

export async function getOne(req, res) {
  const court = await courtService.getCourt(req.params.id);
  sendSuccess(res, { data: court });
}

export async function availability(req, res) {
  const { date } = matchedData(req, { locations: ['query'] });
  const data = await courtService.getAvailability(req.params.id, date);
  sendSuccess(res, { data });
}

export async function create(req, res) {
  const court = await courtService.createCourt(matchedData(req, { locations: ['body'] }), req.user._id);
  sendSuccess(res, { status: 201, message: 'Cancha creada', data: court });
}

export async function update(req, res) {
  const court = await courtService.updateCourt(req.params.id, matchedData(req, { locations: ['body'] }));
  sendSuccess(res, { message: 'Cancha actualizada', data: court });
}

export async function remove(req, res) {
  await courtService.deleteCourt(req.params.id);
  sendSuccess(res, { message: 'Cancha eliminada' });
}
