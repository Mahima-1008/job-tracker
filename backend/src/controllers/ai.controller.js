import mongoose from 'mongoose';
import { z } from 'zod';
import { Resume } from '../models/Resume.js';
import {
  analyzeJobDescription,
  analyzeResumeMatch,
} from '../services/aiAnalysis.service.js';
import { extractTextFromPdfBuffer } from '../services/pdf.service.js';
import { readLocalResumeFile } from '../services/storage.service.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const MAX_JOB_DESCRIPTION_LENGTH = 15000;

export const extractSkillsSchema = z.object({
  jobDescription: z
    .string({ required_error: 'Job description is required' })
    .trim()
    .min(30, 'Job description must be at least 30 characters')
    .max(
      MAX_JOB_DESCRIPTION_LENGTH,
      `Job description must not exceed ${MAX_JOB_DESCRIPTION_LENGTH} characters`
    ),
});

export const resumeMatchRequestSchema = z.object({
  resumeId: z
    .string({ required_error: 'Resume selection is required' })
    .refine((id) => mongoose.Types.ObjectId.isValid(id), 'Invalid resume ID'),
  jobDescription: z
    .string({ required_error: 'Job description is required' })
    .trim()
    .min(30, 'Job description must be at least 30 characters')
    .max(
      MAX_JOB_DESCRIPTION_LENGTH,
      `Job description must not exceed ${MAX_JOB_DESCRIPTION_LENGTH} characters`
    ),
});

/**
 * POST /api/ai/extract-skills
 */
export const extractSkills = asyncHandler(async (req, res) => {
  const analysis = await analyzeJobDescription(req.body.jobDescription);

  res.status(200).json({
    success: true,
    message: 'Job description analyzed successfully',
    data: { analysis },
  });
});

/**
 * POST /api/ai/resume-match
 */
export const resumeMatch = asyncHandler(async (req, res) => {
  const { resumeId, jobDescription } = req.body;

  const resume = await Resume.findOne({
    _id: resumeId,
    userId: req.user._id,
  });

  if (!resume) {
    throw new ApiError(404, 'Resume not found');
  }

  let pdfBuffer;
  if (resume.storageProvider === 'cloudinary') {
    const response = await fetch(resume.fileUrl);
    if (!response.ok) {
      throw new ApiError(502, 'Failed to retrieve resume PDF from storage');
    }
    pdfBuffer = Buffer.from(await response.arrayBuffer());
  } else {
    try {
      pdfBuffer = await readLocalResumeFile(resume.storageKey);
    } catch {
      throw new ApiError(404, 'Resume file could not be located on storage');
    }
  }

  const resumeText = await extractTextFromPdfBuffer(pdfBuffer);
  const match = await analyzeResumeMatch({ resumeText, jobDescription });

  res.status(200).json({
    success: true,
    message: 'Resume match analysis completed',
    data: {
      match,
      resume: {
        _id: resume._id,
        resumeName: resume.resumeName,
        fileName: resume.fileName,
      },
    },
  });
});
