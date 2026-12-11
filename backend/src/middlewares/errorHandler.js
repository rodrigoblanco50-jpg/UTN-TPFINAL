import { env } from '../config/env.js';

// Manejo CENTRALIZADO de errores. Express lo reconoce por tener 4 parámetros.
// Todo error lanzado en rutas/controllers/services termina acá
// (Express 5 captura también los errores de funciones async).
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  let status = err.statusCode || 500;
  let message = err.message || 'Error interno del servidor';
  let errors = err.errors;

  // Traducimos errores conocidos de librerías a códigos HTTP correctos
  if (err.name === 'ValidationError' && !err.statusCode) {
    // Validación de Mongoose
    status = 400;
    message = 'Datos inválidos';
    errors = Object.values(err.errors).map((e) => ({ field: e.path, msg: e.message }));
  } else if (err.name === 'CastError') {
    // Ej: /api/courts/123 con un id que no es ObjectId
    status = 400;
    message = `Valor inválido para "${err.path}"`;
    errors = undefined;
  } else if (err.code === 11000) {
    // Índice único duplicado (ej: email ya registrado)
    status = 409;
    const field = Object.keys(err.keyValue || {})[0];
    message = `Ya existe un registro con ese ${field}`;
  } else if (err.type === 'entity.parse.failed') {
    // Body con JSON mal formado
    status = 400;
    message = 'El cuerpo de la petición no es un JSON válido';
  } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    status = 401;
    message = err.name === 'TokenExpiredError' ? 'El token expiró' : 'Token inválido';
  }

  // Los errores 5xx se loguean. Si NO son AppError (o sea, son bugs inesperados),
  // en producción no exponemos el detalle. Los AppError (ej. 502 "no se pudo enviar el mail")
  // conservan su mensaje porque fue escrito para el usuario.
  if (status >= 500) {
    console.error('💥', err);
    if (env.nodeEnv === 'production' && !err.isOperational) message = 'Error interno del servidor';
  }

  const body = { success: false, message };
  if (errors) body.errors = errors;
  if (env.nodeEnv !== 'production' && status >= 500) body.stack = err.stack;

  res.status(status).json(body);
}
