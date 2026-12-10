import { body, query } from 'express-validator';
import { validate } from '../middlewares/validate.js';
import { COURT_TYPES, COURT_SURFACES, COURT_FORMATS } from '../models/Court.js';

// Arma las reglas del body. En "update" todos los campos son opcionales.
const courtBodyRules = (isUpdate) => {
  // field('x') => obligatorio al crear, opcional al editar
  const field = (name) =>
    isUpdate ? body(name).optional() : body(name).exists({ values: 'null' }).withMessage('Campo obligatorio').bail();

  return [
    field('name').isString().trim().isLength({ min: 3, max: 80 }).withMessage('El nombre debe tener entre 3 y 80 caracteres'),
    field('address').isString().trim().isLength({ min: 5, max: 120 }).withMessage('La dirección debe tener entre 5 y 120 caracteres'),
    field('type').isIn(COURT_TYPES).withMessage(`type debe ser: ${COURT_TYPES.join(', ')}`),
    field('surface').isIn(COURT_SURFACES).withMessage(`surface debe ser: ${COURT_SURFACES.join(', ')}`),
    field('format').isIn(COURT_FORMATS).withMessage(`format debe ser: ${COURT_FORMATS.join(', ')}`),
    field('pricePerHour').isFloat({ min: 0 }).withMessage('El precio debe ser un número mayor o igual a 0').toFloat(),
    field('openingHour').isInt({ min: 0, max: 23 }).withMessage('openingHour debe ser un entero entre 0 y 23').toInt(),
    field('closingHour').isInt({ min: 1, max: 24 }).withMessage('closingHour debe ser un entero entre 1 y 24').toInt(),
    body('imageUrl')
      .optional({ values: 'falsy' })
      .isURL({ protocols: ['http', 'https'], require_protocol: true })
      .withMessage('imageUrl debe ser una URL válida (http/https)'),
    body('isActive').optional().isBoolean({ strict: true }).withMessage('isActive debe ser true o false').toBoolean(),
  ];
};

export const createCourtValidator = [...courtBodyRules(false), validate];
export const updateCourtValidator = [...courtBodyRules(true), validate];

// Filtros del listado: GET /api/courts?type=indoor&format=5x5&active=true&q=norte
export const listCourtsValidator = [
  query('type').optional().isIn(COURT_TYPES).withMessage('type inválido'),
  query('surface').optional().isIn(COURT_SURFACES).withMessage('surface inválido'),
  query('format').optional().isIn(COURT_FORMATS).withMessage('format inválido'),
  query('active').optional().isBoolean().withMessage('active debe ser true o false').toBoolean(),
  query('q').optional().isString().trim().isLength({ max: 50 }),
  validate,
];
