import mongoose from 'mongoose';
import { z } from 'zod';
import { JobApplication } from '../models/JobApplication.js';
import { Resume } from '../models/Resume.js';
import {
  readLocalResumeFile,
  removeStoredResumeFile,
  storeResumeFile,
} from '../services/storage.service.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const uploadMetaSchema = z.object({
  resumeName: z
    .string()
    .trim()
    .min(1, 'Resume name is required')
    .max(120, 'Resume name must be at most 120 characters')
    .optional(),
  description: z
    .string()
    .trim()
    .max(1000, 'Description must be at most 1000 characters')
    .optional()
    .default(''),
});

export const updateResumeSchema = z
  .object({
    resumeName: z
      .string()
      .trim()
      .min(1, 'Resume name cannot be empty')
      .max(120, 'Resume name must be at most 120 characters')
      .optional(),
    description: z
      .string()
      .trim()
      .max(1000, 'Description must be at most 1000 characters')
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

function assertValidObjectId(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid resume ID');
  }
}

/**
 * POST /api/resumes
 */
export const uploadResume = asyncHandler(async (req, res) => {
  const parsed = uploadMetaSchema.safeParse(req.body);
  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors;
    const firstMsg = Object.values(fieldErrors).flat()[0] || 'Validation failed';
    throw new ApiError(400, firstMsg, fieldErrors);
  }

  const defaultName = req.file.originalname.replace(/\.pdf$/i, '').slice(0, 120);
  const resumeName = parsed.data.resumeName || defaultName || 'Untitled Resume';

  const stored = await storeResumeFile({
    buffer: req.file.buffer,
    originalName: req.file.originalname,
    userId: req.user._id.toString(),
  });

  const resume = new Resume({
    userId: req.user._id,
    resumeName,
    fileName: req.file.originalname,
    fileType: req.file.mimetype || 'application/pdf',
    fileSize: req.file.size,
    description: parsed.data.description,
    storageProvider: stored.storageProvider,
    storageKey: stored.storageKey,
    fileUrl: stored.fileUrl || 'pending',
  });

  if (stored.storageProvider === 'local') {
    resume.fileUrl = `/api/resumes/${resume._id}/download`;
  }

  await resume.save();

  res.status(201).json({
    success: true,
    message: 'Resume uploaded successfully',
    data: { resume: resume.toJSON() },
  });
});

/**
 * GET /api/resumes
 */
export const getResumes = asyncHandler(async (req, res) => {
  const resumes = await Resume.find({ userId: req.user._id }).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: { resumes },
  });
});

/**
 * GET /api/resumes/:id
 */
export const getResumeById = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id);

  const resume = await Resume.findOne({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!resume) {
    throw new ApiError(404, 'Resume not found');
  }

  res.status(200).json({
    success: true,
    data: { resume },
  });
});

/**
 * GET /api/resumes/:id/download
 */
export const downloadResume = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id);

  const resume = await Resume.findOne({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!resume) {
    throw new ApiError(404, 'Resume not found');
  }

  if (resume.storageProvider === 'cloudinary') {
    return res.redirect(resume.fileUrl);
  }

  let fileBuffer;
  try {
    fileBuffer = await readLocalResumeFile(resume.storageKey);
  } catch {
    throw new ApiError(404, 'Resume file could not be located on storage');
  }

  const safeDownloadName = resume.fileName.replace(/["\r\n]/g, '_');
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${safeDownloadName}"`
  );
  res.send(fileBuffer);
});

/**
 * PATCH /api/resumes/:id
 */
export const updateResume = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id);

  const resume = await Resume.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { $set: req.body },
    { new: true, runValidators: true }
  );

  if (!resume) {
    throw new ApiError(404, 'Resume not found');
  }

  res.status(200).json({
    success: true,
    message: 'Resume updated successfully',
    data: { resume },
  });
});

/**
 * DELETE /api/resumes/:id
 */
export const deleteResume = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id);

  const resume = await Resume.findOneAndDelete({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!resume) {
    throw new ApiError(404, 'Resume not found');
  }

  await Promise.all([
    removeStoredResumeFile({
      storageProvider: resume.storageProvider,
      storageKey: resume.storageKey,
    }),
    JobApplication.updateMany(
      { userId: req.user._id, resumeId: resume._id },
      { $set: { resumeId: null } }
    ),
  ]);

  res.status(200).json({
    success: true,
    message: 'Resume deleted successfully',
  });
});
