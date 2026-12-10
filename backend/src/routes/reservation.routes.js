import { Router } from 'express';
import * as reservationController from '../controllers/reservation.controller.js';
import { authenticate, authorize } from '../middlewares/auth.js';
import { idParamValidator } from '../validators/common.validators.js';
import {
  createReservationValidator,
  updateReservationValidator,
  listReservationsValidator,
} from '../validators/reservation.validators.js';

const router = Router();

// Todas las rutas de reservas requieren estar logueado
router.use(authenticate);

router.get('/me', listReservationsValidator, reservationController.listMine);
router.get('/', authorize('admin'), listReservationsValidator, reservationController.listAll);
router.get('/:id', idParamValidator, reservationController.getOne);
router.post('/', createReservationValidator, reservationController.create);
router.put('/:id', idParamValidator, updateReservationValidator, reservationController.update);
router.patch('/:id/cancel', idParamValidator, reservationController.cancel);
router.delete('/:id', idParamValidator, reservationController.remove);

export default router;
