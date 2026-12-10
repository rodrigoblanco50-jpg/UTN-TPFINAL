import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

// ---------- JWT (sesión) ----------
// payload: sub = id del usuario, role = para autorizar sin ir a la BD a buscarlo
export function signAccessToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

// Lanza JsonWebTokenError / TokenExpiredError si es inválido (los traduce el errorHandler a 401)
export function verifyAccessToken(token) {
  return jwt.verify(token, env.jwtSecret);
}

// ---------- Token de verificación de email ----------
// Se genera un token aleatorio: el "plano" va en el link del mail
// y en la BD se guarda su hash SHA-256 (si alguien lee la BD, no puede usarlo).
export function createVerificationToken() {
  const token = crypto.randomBytes(32).toString('hex');
  return { token, tokenHash: hashToken(token) };
}

export function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}
