import { Router } from 'express';
import healthRoutes from './health.routes.js';

// Router principal: agrupa todos los módulos bajo /api
const router = Router();

router.use('/health', healthRoutes);
// Fase 2: router.use('/auth', authRoutes);
// Fase 3: router.use('/courts', courtRoutes); router.use('/reservations', reservationRoutes);

export default router;
