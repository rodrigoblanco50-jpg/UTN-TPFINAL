import * as authService from '../services/auth.service.js';
import { sendSuccess } from '../utils/response.js';

// Los controllers SOLO leen la request, llaman al service y arman la respuesta.
// Si el service lanza un AppError, Express 5 lo pasa solo al errorHandler.

export async function register(req, res) {
  const { name, email, password } = req.body;
  const user = await authService.register({ name, email, password });
  sendSuccess(res, {
    status: 201,
    message: 'Usuario registrado. Revisá tu email para activar la cuenta.',
    data: { user },
  });
}

export async function verifyEmail(req, res) {
  const user = await authService.verifyEmail(req.params.token);
  sendSuccess(res, { message: 'Email verificado. Ya podés iniciar sesión.', data: { user } });
}

export async function resendVerification(req, res) {
  await authService.resendVerification(req.body.email);
  sendSuccess(res, { message: 'Si el email está registrado y sin verificar, te enviamos un nuevo link.' });
}

export async function login(req, res) {
  const { token, user } = await authService.login(req.body);
  sendSuccess(res, { message: 'Login exitoso', data: { token, user } });
}

// req.user lo carga el middleware authenticate
export function me(req, res) {
  sendSuccess(res, { data: { user: req.user } });
}
