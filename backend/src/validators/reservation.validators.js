import { body, query } from 'express-validator';
import { validate } from '../middlewares/validate.js';
import { dateRule } from './common.validators.js';
import { RESERVATION_STATUS } from '../models/Reservation.js';

// En "update" todos los campos son opcionales (se combinan con los existentes en el service)
const reservationBodyRules = (isUpdate) => {
  const req = (chain) => (isUpdate ? chain.optional() : chain.exists().withMessage('Campo obligatorio').bail());
  return [
    req(body('court')).isMongoId().withMessage('court debe ser un id de cancha válido'),
    dateRule(req(body('date'))),
    req(body('startHour')).isInt({ min: 0, max: 23 }).withMessage('startHour debe ser un entero entre 0 y 23').toInt(),
    req(body('endHour')).isInt({ min: 1, max: 24 }).withMessage('endHour debe ser un entero entre 1 y 24').toInt(),
    body('players').optional({ values: 'null' }).isInt({ min: 1, max: 20 }).withMessage('players debe ser un entero entre 1 y 20').toInt(),
    body('notes').optional().isString().trim().isLength({ max: 200 }).withMessage('Las notas pueden tener hasta 200 caracteres'),
  ];
};

export const createReservationValidator = [...reservationBodyRules(false), validate];
export const updateReservationValidator = [...reservationBodyRules(true), validate];

export const listReservationsValidator = [
  query('status').optional().isIn(RESERVATION_STATUS).withMessage(`status debe ser: ${RESERVATION_STATUS.join(', ')}`),
  dateRule(query('date').optional()),
  validate,
];
