import { Router } from 'express';
import {
  extractSkills,
  extractSkillsSchema,
  resumeMatch,
  resumeMatchRequestSchema,
} from '../controllers/ai.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { aiRateLimiter } from '../middleware/rateLimit.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';

const router = Router();

router.use(requireAuth);
router.use(aiRateLimiter);

router.post('/extract-skills', validateBody(extractSkillsSchema), extractSkills);
router.post('/resume-match', validateBody(resumeMatchRequestSchema), resumeMatch);

export default router;
