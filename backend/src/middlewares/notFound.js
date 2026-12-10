import { AppError } from '../utils/AppError.js';

// Se ejecuta si ninguna ruta coincidió -> 404 en formato JSON
export function notFound(req, res, next) {
  next(AppError.notFound(`Ruta no encontrada: ${req.method} ${req.originalUrl}`));
}
