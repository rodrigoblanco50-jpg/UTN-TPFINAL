import { Router } from 'express';
import * as courtController from '../controllers/court.controller.js';
import { authenticate, authorize } from '../middlewares/auth.js';
import { idParamValidator, requiredDateQuery } from '../validators/common.validators.js';
import { createCourtValidator, updateCourtValidator, listCourtsValidator } from '../validators/court.validators.js';

const router = Router();
const adminOnly = [authenticate, authorize('admin')];

// Públicas: cualquiera puede ver canchas y su disponibilidad
router.get('/', listCourtsValidator, courtController.list);
router.get('/:id', idParamValidator, courtController.getOne);
router.get('/:id/availability', idParamValidator, requiredDateQuery, courtController.availability);

// Protegidas: JWT + rol admin
router.post('/', adminOnly, createCourtValidator, courtController.create);
router.put('/:id', adminOnly, idParamValidator, updateCourtValidator, courtController.update);
router.delete('/:id', adminOnly, idParamValidator, courtController.remove);

export default router;
