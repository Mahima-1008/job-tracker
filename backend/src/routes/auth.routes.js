import { Router } from 'express';
import {
  getMe,
  login,
  loginSchema,
  logout,
  preferencesSchema,
  register,
  registerSchema,
  updatePreferences,
} from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { authRateLimiter } from '../middleware/rateLimit.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';

const router = Router();

router.post('/register', authRateLimiter, validateBody(registerSchema), register);
router.post('/login', authRateLimiter, validateBody(loginSchema), login);
router.post('/logout', logout);
router.get('/me', requireAuth, getMe);
router.patch('/preferences', requireAuth, validateBody(preferencesSchema), updatePreferences);

export default router;
