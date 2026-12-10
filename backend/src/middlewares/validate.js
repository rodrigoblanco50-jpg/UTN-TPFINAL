import { validationResult } from 'express-validator';
import { AppError } from '../utils/AppError.js';

// Se coloca DESPUÉS de las reglas de express-validator en cada ruta.
// Si alguna regla falló, corta la cadena con un 400 y el detalle por campo.
export function validate(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const errors = result.array().map((e) => ({ field: e.path, msg: e.msg }));
  next(AppError.badRequest('Datos inválidos', errors));
}
