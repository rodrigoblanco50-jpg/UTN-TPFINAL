import bcrypt from 'bcrypt';
import { userRepository } from '../repositories/user.repository.js';
import { sendVerificationEmail } from './mail.service.js';
import { createVerificationToken, hashToken, signAccessToken } from '../utils/tokens.js';
import { AppError } from '../utils/AppError.js';

const SALT_ROUNDS = 10; // costo de bcrypt: más alto = más seguro pero más lento
const VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000; // 24 horas

// ---------- Registro ----------
export async function register({ name, email, password }) {
  const existing = await userRepository.findByEmail(email);
  if (existing) throw AppError.conflict('Ese email ya está registrado');

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const { token, tokenHash } = createVerificationToken();

  // role NO se toma del body: todo registro es "user" (los admins se crean por script)
  const user = await userRepository.create({
    name,
    email,
    password: passwordHash,
    verificationToken: tokenHash,
    verificationTokenExpires: new Date(Date.now() + VERIFICATION_TTL_MS),
  });

  // Si el mail no sale, deshacemos el registro para que pueda intentar de nuevo
  try {
    await sendVerificationEmail(user, token);
  } catch (err) {
    console.error('Error enviando mail de verificación:', err.message);
    await userRepository.deleteById(user.id);
    throw new AppError('No pudimos enviar el mail de verificación. Intentá de nuevo más tarde.', 502);
  }

  return user;
}

// ---------- Verificación de email ----------
export async function verifyEmail(token) {
  const user = await userRepository.findByValidVerificationToken(hashToken(token));
  if (!user) throw AppError.badRequest('El link de verificación es inválido o venció');
  return userRepository.markVerified(user.id);
}

// ---------- Reenvío del mail de verificación ----------
// Responde lo mismo exista o no el email, para no revelar qué emails están registrados
export async function resendVerification(email) {
  const user = await userRepository.findByEmail(email);
  if (!user || user.isVerified) return;

  const { token, tokenHash } = createVerificationToken();
  await userRepository.updateById(user.id, {
    verificationToken: tokenHash,
    verificationTokenExpires: new Date(Date.now() + VERIFICATION_TTL_MS),
  });
  try {
    await sendVerificationEmail(user, token);
  } catch (err) {
    console.error('Error reenviando mail de verificación:', err.message);
    throw new AppError('No pudimos enviar el mail. Intentá de nuevo más tarde.', 502);
  }
}

// ---------- Login ----------
export async function login({ email, password }) {
  const user = await userRepository.findByEmailWithPassword(email);
  // Mismo mensaje si no existe o si la contraseña es incorrecta (no damos pistas)
  const valid = user && (await bcrypt.compare(password, user.password));
  if (!valid) throw AppError.unauthorized('Email o contraseña incorrectos');

  if (!user.isVerified) {
    throw AppError.forbidden('Tenés que verificar tu email antes de iniciar sesión');
  }

  return { token: signAccessToken(user), user };
}

// ---------- Usuario actual (lo usa el middleware de auth) ----------
export async function getUserById(id) {
  const user = await userRepository.findById(id);
  if (!user) throw AppError.unauthorized('El usuario del token ya no existe');
  return user;
}
