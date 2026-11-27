import { Router } from 'express';
import {
  createNote,
  createNoteSchema,
  deleteNote,
  getNoteById,
  getNotes,
  updateNote,
  updateNoteSchema,
} from '../controllers/note.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';

const router = Router();

router.use(requireAuth);

router.post('/', validateBody(createNoteSchema), createNote);
router.get('/', getNotes);
router.get('/:id', getNoteById);
router.put('/:id', validateBody(updateNoteSchema), updateNote);
router.delete('/:id', deleteNote);

export default router;
