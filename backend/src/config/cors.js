import { env } from './env.js';
import { AppError } from '../utils/AppError.js';

// Solo se aceptan requests desde los orígenes listados en CORS_ORIGINS.
// Las requests sin "origin" (Postman, curl, health checks de Render) se permiten.
export const corsOptions = {
  origin(origin, callback) {
    if (!origin || env.corsOrigins.includes(origin)) return callback(null, true);
    return callback(new AppError(`Origen no permitido por CORS: ${origin}`, 403));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};
