import { Router } from 'express';
import healthRoutes from './health.routes.js';
import authRoutes from './auth.routes.js';
import courtRoutes from './court.routes.js';
import reservationRoutes from './reservation.routes.js';

// Router principal: agrupa todos los módulos bajo /api
const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/courts', courtRoutes);
router.use('/reservations', reservationRoutes);

export default router;
