import { Router } from 'express';
import * as authController from '../controllers/auth.controller.js';
import { authenticate } from '../middlewares/auth.js';
import {
  registerValidator,
  loginValidator,
  resendValidator,
  verifyTokenValidator,
} from '../validators/auth.validators.js';

const router = Router();

// Cadena de cada ruta: validación -> (auth) -> controller
router.post('/register', registerValidator, authController.register);
router.get('/verify/:token', verifyTokenValidator, authController.verifyEmail);
router.post('/resend-verification', resendValidator, authController.resendVerification);
router.post('/login', loginValidator, authController.login);
router.get('/me', authenticate, authController.me);

export default router;
