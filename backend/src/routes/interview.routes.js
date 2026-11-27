import { Router } from 'express';
import {
  createInterview,
  createInterviewSchema,
  deleteInterview,
  getInterviewById,
  getInterviews,
  updateInterview,
  updateInterviewSchema,
} from '../controllers/interview.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';

const router = Router();

router.use(requireAuth);

router.post('/', validateBody(createInterviewSchema), createInterview);
router.get('/', getInterviews);
router.get('/:id', getInterviewById);
router.put('/:id', validateBody(updateInterviewSchema), updateInterview);
router.delete('/:id', deleteInterview);

export default router;
