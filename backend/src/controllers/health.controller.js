import { getDbStatus } from '../config/db.js';
import { sendSuccess } from '../utils/response.js';

// GET /api/health -> sirve para chequear que la API y la BD estén vivas
export function getHealth(req, res) {
  sendSuccess(res, {
    message: 'API funcionando',
    data: { status: 'ok', db: getDbStatus(), uptime: Math.round(process.uptime()) },
  });
}
