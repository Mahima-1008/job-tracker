import { Router } from 'express';
import {
  createApplication,
  createApplicationSchema,
  deleteApplication,
  getApplicationById,
  getApplications,
  updateApplication,
  updateApplicationSchema,
} from '../controllers/application.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';

const router = Router();

router.use(requireAuth);

router.post('/', validateBody(createApplicationSchema), createApplication);
router.get('/', getApplications);
router.get('/:id', getApplicationById);
router.put('/:id', validateBody(updateApplicationSchema), updateApplication);
router.delete('/:id', deleteApplication);

export default router;
