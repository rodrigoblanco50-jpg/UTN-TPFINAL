// Convierte un error de axios en un mensaje legible para mostrar en pantalla
export function getErrorMessage(error) {
  if (error.response?.data?.message) return error.response.data.message;
  if (error.code === 'ECONNABORTED') return 'El servidor tardó demasiado en responder. Probá de nuevo.';
  if (error.request) return 'No se pudo conectar con el servidor. Revisá tu conexión.';
  return 'Ocurrió un error inesperado.';
}

// Errores de validación por campo: [{field, msg}] -> { email: 'msg', ... }
export function getFieldErrors(error) {
  const list = error.response?.data?.errors || [];
  return list.reduce((acc, e) => ({ ...acc, [e.field]: acc[e.field] || e.msg }), {});
}
