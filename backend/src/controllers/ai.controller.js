import { z } from 'zod';
import { analyzeJobDescription } from '../services/aiAnalysis.service.js';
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
