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
};

// Falla rápido al arrancar si falta una variable obligatoria
export function assertEnv(keys) {
  const missing = keys.filter((k) => !process.env[k]);
  if (missing.length) {
    throw new Error(`Faltan variables de entorno: ${missing.join(', ')} (revisá el .env)`);
  }
}
