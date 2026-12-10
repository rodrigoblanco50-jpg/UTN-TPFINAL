// Carga las variables del archivo .env y las expone en un único objeto.
// Así el resto del código nunca lee process.env directamente.
import 'dotenv/config';

export const env = {
  port: Number(process.env.PORT) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGO_URI,
  // "http://a.com, http://b.com" -> ['http://a.com', 'http://b.com']
  corsOrigins: (process.env.CORS_ORIGINS || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),

  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',

  smtp: {
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587, // configurable: 587, 465 o 2525
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  mailFrom: process.env.MAIL_FROM || 'Canchas Basket <no-reply@example.com>',
  timezone: process.env.APP_TIMEZONE || 'America/Argentina/Buenos_Aires',
  frontendUrl: (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/$/, ''),
};

// Falla rápido al arrancar si falta una variable obligatoria
export function assertEnv(keys) {
  const missing = keys.filter((k) => !process.env[k]);
  if (missing.length) {
    throw new Error(`Faltan variables de entorno: ${missing.join(', ')} (revisá el .env)`);
  }
}
