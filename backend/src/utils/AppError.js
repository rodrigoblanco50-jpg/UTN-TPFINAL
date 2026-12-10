// Error "esperado" de la aplicación: lleva el código HTTP que corresponde.
// Los services lo lanzan (throw new AppError('No encontrado', 404)) y el
// errorHandler lo transforma en la respuesta JSON.
export class AppError extends Error {
  constructor(message, statusCode = 500, errors = undefined) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.errors = errors; // detalle opcional, ej. errores de validación por campo
    this.isOperational = true; // distingue errores previstos de bugs
  }

  // Atajos para los casos más comunes
  static badRequest(msg = 'Solicitud inválida', errors) { return new AppError(msg, 400, errors); }
  static unauthorized(msg = 'No autenticado') { return new AppError(msg, 401); }
  static forbidden(msg = 'No tenés permiso para esta acción') { return new AppError(msg, 403); }
  static notFound(msg = 'Recurso no encontrado') { return new AppError(msg, 404); }
  static conflict(msg = 'Conflicto con el estado actual') { return new AppError(msg, 409); }
}
