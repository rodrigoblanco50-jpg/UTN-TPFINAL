import { param, query } from 'express-validator';
import { validate } from '../middlewares/validate.js';

// :id debe ser un ObjectId válido de MongoDB
export const idParamValidator = [param('id').isMongoId().withMessage('Id inválido'), validate];

// Regla reutilizable para fechas "YYYY-MM-DD" (en body o query)
export const dateRule = (field) =>
  field.isDate({ format: 'YYYY-MM-DD', strictMode: true }).withMessage('La fecha debe tener formato YYYY-MM-DD');

export const requiredDateQuery = [
  dateRule(query('date').exists().withMessage('El parámetro date es obligatorio').bail()),
  validate,
];
