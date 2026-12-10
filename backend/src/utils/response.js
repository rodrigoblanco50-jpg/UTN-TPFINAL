// Formato único para todas las respuestas exitosas:
// { success: true, message, data }
export function sendSuccess(res, { status = 200, message = 'OK', data = null } = {}) {
  return res.status(status).json({ success: true, message, data });
}
