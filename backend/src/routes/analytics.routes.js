import { Router } from 'express';
import { getAnalyticsOverview } from '../controllers/analytics.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.use(requireAuth);

router.get('/overview', getAnalyticsOverview);

export default router;
