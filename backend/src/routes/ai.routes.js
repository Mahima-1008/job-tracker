import { Router } from 'express';
import { extractSkills, extractSkillsSchema } from '../controllers/ai.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';

const router = Router();

router.use(requireAuth);

router.post('/extract-skills', validateBody(extractSkillsSchema), extractSkills);

export default router;
