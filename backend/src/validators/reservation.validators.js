import { body, query } from 'express-validator';
import { validate } from '../middlewares/validate.js';
import { dateRule } from './common.validators.js';
import { PAYMENT_METHODS, RESERVATION_STATUS } from '../models/Reservation.js';

// En "update" todos los campos son opcionales (se combinan con los existentes en el service)
const reservationBodyRules = (isUpdate) => {
  const req = (chain) => (isUpdate ? chain.optional() : chain.exists().withMessage('Campo obligatorio').bail());
  return [
    req(body('court')).isMongoId().withMessage('court debe ser un id de cancha válido'),
    dateRule(req(body('date'))),
    req(body('startHour')).isInt({ min: 0, max: 23 }).withMessage('startHour debe ser un entero entre 0 y 23').toInt(),
    req(body('endHour')).isInt({ min: 1, max: 24 }).withMessage('endHour debe ser un entero entre 1 y 24').toInt(),
    req(body('firstName')).isString().trim().isLength({ min: 2, max: 50 }).withMessage('El nombre debe tener entre 2 y 50 caracteres'),
    req(body('lastName')).isString().trim().isLength({ min: 2, max: 50 }).withMessage('El apellido debe tener entre 2 y 50 caracteres'),
    // Teléfono: dígitos, espacios, guiones y un "+" opcional al principio (8 a 20 caracteres)
    req(body('phone')).isString().trim().matches(/^\+?[\d\s-]{8,20}$/).withMessage('Ingresá un teléfono válido (solo números, espacios o guiones)'),
    req(body('email')).isString().trim().isEmail().withMessage('Ingresá un email válido').toLowerCase(),
    // opcional acá: en canchas gratis no hace falta (el service lo exige si hay que pagar)
    body('paymentMethod').optional().isIn(PAYMENT_METHODS).withMessage('El método de pago debe ser efectivo o transferencia'),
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
