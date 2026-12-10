import { verifyAccessToken } from '../utils/tokens.js';
import { getUserById } from '../services/auth.service.js';
import { AppError } from '../utils/AppError.js';

// authenticate: exige header "Authorization: Bearer <token>".
// Verifica firma y expiración del JWT y deja el usuario en req.user.
export async function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw AppError.unauthorized('Falta el token (Authorization: Bearer <token>)');
  }

  const payload = verifyAccessToken(token); // si es inválido/expirado lanza -> 401
  req.user = await getUserById(payload.sub);
  next();
}

// authorize('admin'): se usa DESPUÉS de authenticate para restringir por rol
export function authorize(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      throw AppError.forbidden('Solo un administrador puede realizar esta acción');
    }
    next();
  };
}
