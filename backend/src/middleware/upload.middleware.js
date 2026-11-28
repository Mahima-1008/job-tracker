import path from 'node:path';
import multer from 'multer';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

const MAX_BYTES = env.MAX_FILE_SIZE_MB * 1024 * 1024;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_BYTES,
    files: 1,
  },
  fileFilter(_req, file, cb) {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const isPdfMime =
      file.mimetype === 'application/pdf' ||
      file.mimetype === 'application/x-pdf';

    if (!isPdfMime || ext !== '.pdf') {
      return cb(new ApiError(400, 'Only PDF resume files (.pdf) are allowed'));
    }

    cb(null, true);
  },
});

/**
 * Wraps Multer upload middleware to convert MulterError into clean ApiError responses
 * and verify PDF magic bytes (%PDF-).
 */
export function uploadPdfResume(req, res, next) {
  const singleUpload = upload.single('file');

  singleUpload(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return next(
            new ApiError(400, `Resume file size must not exceed ${env.MAX_FILE_SIZE_MB} MB`)
          );
        }
        return next(new ApiError(400, err.message));
      }
      return next(err);
    }

    if (!req.file) {
      return next(new ApiError(400, 'Please select a PDF file to upload'));
    }

    // Verify PDF signature (%PDF-)
    const header = req.file.buffer.subarray(0, 5).toString('ascii');
    if (header !== '%PDF-') {
      return next(new ApiError(400, 'Uploaded file is not a valid PDF document'));
    }

    next();
  });
}
