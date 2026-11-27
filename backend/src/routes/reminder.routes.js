import { Router } from 'express';
import {
  completeReminder,
  completeReminderSchema,
  createReminder,
  createReminderSchema,
  deleteReminder,
  getReminders,
  updateReminder,
  updateReminderSchema,
} from '../controllers/reminder.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';

const router = Router();

router.use(requireAuth);

router.post('/', validateBody(createReminderSchema), createReminder);
router.get('/', getReminders);
router.put('/:id', validateBody(updateReminderSchema), updateReminder);
router.patch('/:id/complete', validateBody(completeReminderSchema), completeReminder);
router.delete('/:id', deleteReminder);

export default router;
