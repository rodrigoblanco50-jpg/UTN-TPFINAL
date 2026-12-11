import { body, param } from 'express-validator';
import { validate } from '../middlewares/validate.js';

// Cada export es un array: [reglas..., validate]. Se usa directo en la ruta.

const emailRule = body('email')
  .trim()
  .notEmpty().withMessage('El email es obligatorio').bail()
  .isEmail().withMessage('El email no es válido')
  .normalizeEmail({ gmail_remove_dots: false });

export const registerValidator = [
  body('name')
    .trim()
    .notEmpty().withMessage('El nombre es obligatorio').bail()
    .isLength({ min: 2, max: 50 }).withMessage('El nombre debe tener entre 2 y 50 caracteres'),
  emailRule,
  body('password')
    .isString().withMessage('La contraseña es obligatoria').bail()
    .isLength({ min: 8, max: 72 }).withMessage('La contraseña debe tener entre 8 y 72 caracteres')
    .matches(/[A-Za-z]/).withMessage('La contraseña debe tener al menos una letra')
    .matches(/\d/).withMessage('La contraseña debe tener al menos un número'),
  validate,
];

export const loginValidator = [
  emailRule,
  body('password').isString().withMessage('La contraseña es obligatoria').bail().notEmpty().withMessage('La contraseña es obligatoria'),
  validate,
];

export const resendValidator = [emailRule, validate];

export const verifyTokenValidator = [
  param('token').isHexadecimal().isLength({ min: 64, max: 64 }).withMessage('Token de verificación inválido'),
  validate,
];
