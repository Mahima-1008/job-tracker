import { Router } from 'express';
import {
  deleteResume,
  downloadResume,
  getResumeById,
  getResumes,
  updateResume,
  updateResumeSchema,
  uploadResume,
} from '../controllers/resume.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { uploadPdfResume } from '../middleware/upload.middleware.js';
import { validateBody } from '../middleware/validate.middleware.js';

const router = Router();

router.use(requireAuth);

router.post('/', uploadPdfResume, uploadResume);
router.get('/', getResumes);
router.get('/:id', getResumeById);
router.get('/:id/download', downloadResume);
router.patch('/:id', validateBody(updateResumeSchema), updateResume);
router.delete('/:id', deleteResume);

export default router;
