import mongoose from 'mongoose';
import { z } from 'zod';
import {
  APPLICATION_STATUSES,
  EMPLOYMENT_TYPES,
  JobApplication,
} from '../models/JobApplication.js';
import { Resume } from '../models/Resume.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { createAndEmitNotification } from '../services/notification.service.js';

const optionalUrlSchema = z
  .string()
  .trim()
  .max(500, 'Job URL must be at most 500 characters')
  .refine(
    (val) => !val || /^https?:\/\/.+/i.test(val),
    'Job URL must start with http:// or https://'
  )
  .optional()
  .default('');

export const createApplicationSchema = z.object({
  companyName: z
    .string({ required_error: 'Company name is required' })
    .trim()
    .min(1, 'Company name is required')
    .max(120, 'Company name must be at most 120 characters'),
  jobTitle: z
    .string({ required_error: 'Job title is required' })
    .trim()
    .min(1, 'Job title is required')
    .max(120, 'Job title must be at most 120 characters'),
  jobDescription: z
    .string()
    .trim()
    .max(5000, 'Job description must be at most 5000 characters')
    .optional()
    .default(''),
  jobUrl: optionalUrlSchema,
  location: z
    .string()
    .trim()
    .max(120, 'Location must be at most 120 characters')
    .optional()
    .default(''),
  employmentType: z.enum(EMPLOYMENT_TYPES).optional().default('Full-time'),
  salary: z
    .string()
    .trim()
    .max(80, 'Salary must be at most 80 characters')
    .optional()
    .default(''),
  applicationDate: z.coerce.date().optional(),
  status: z.enum(APPLICATION_STATUSES).optional().default('Applied'),
  notes: z
    .string()
    .trim()
    .max(3000, 'Notes must be at most 3000 characters')
    .optional()
    .default(''),
  resumeId: z
    .union([
      z.string().refine((id) => mongoose.Types.ObjectId.isValid(id), 'Invalid resume ID'),
      z.literal(''),
      z.null(),
    ])
    .optional(),
  skillAnalysis: z
    .object({
      technicalSkills: z.array(z.string().trim()).max(40).optional().default([]),
      softSkills: z.array(z.string().trim()).max(40).optional().default([]),
      requiredExperience: z.array(z.string().trim()).max(40).optional().default([]),
      educationRequirements: z.array(z.string().trim()).max(40).optional().default([]),
      responsibilities: z.array(z.string().trim()).max(40).optional().default([]),
      keywords: z.array(z.string().trim()).max(40).optional().default([]),
      analyzedAt: z.coerce.date().optional(),
    })
    .optional(),
});

export const updateApplicationSchema = createApplicationSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one field must be provided for update' }
);

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function assertValidObjectId(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid application ID');
  }
}

async function resolveOwnedResumeId(resumeId, userId) {
  if (!resumeId) return null;
  const resume = await Resume.findOne({ _id: resumeId, userId });
  if (!resume) {
    throw new ApiError(404, 'Associated resume not found');
  }
  return resume._id;
}

const POPULATE_RESUME = {
  path: 'resumeId',
  select: 'resumeName fileName fileSize fileUrl',
};

/**
 * POST /api/applications
 */
export const createApplication = asyncHandler(async (req, res) => {
  const resumeId = await resolveOwnedResumeId(req.body.resumeId, req.user._id);

  const created = await JobApplication.create({
    ...req.body,
    resumeId,
    userId: req.user._id,
  });

  const application = await JobApplication.findById(created._id).populate(POPULATE_RESUME);

  res.status(201).json({
    success: true,
    message: 'Application created successfully',
    data: { application },
  });
});

/**
 * GET /api/applications
 * Supports pagination (page, limit), search (companyName/jobTitle), status filter, and sort (newest/oldest).
 */
export const getApplications = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
  const sortParam = req.query.sort === 'oldest' ? 'oldest' : 'newest';

  if (status && !APPLICATION_STATUSES.includes(status)) {
    throw new ApiError(400, 'Invalid status filter');
  }

  const filter = { userId: req.user._id };

  if (status) {
    filter.status = status;
  }

  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ companyName: regex }, { jobTitle: regex }];
  }

  const sortOrder =
    sortParam === 'oldest'
      ? { applicationDate: 1, createdAt: 1 }
      : { applicationDate: -1, createdAt: -1 };

  const skip = (page - 1) * limit;

  const [applications, total, statusBuckets] = await Promise.all([
    JobApplication.find(filter)
      .populate(POPULATE_RESUME)
      .sort(sortOrder)
      .skip(skip)
      .limit(limit),
    JobApplication.countDocuments(filter),
    JobApplication.aggregate([
      { $match: { userId: req.user._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
  ]);

  const stats = {
    total: 0,
    Applied: 0,
    Interview: 0,
    Assessment: 0,
    Offer: 0,
    Rejected: 0,
    Withdrawn: 0,
  };

  for (const bucket of statusBuckets) {
    if (bucket._id in stats) {
      stats[bucket._id] = bucket.count;
    }
    stats.total += bucket.count;
  }

  res.status(200).json({
    success: true,
    data: {
      applications,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
      stats,
    },
  });
});

/**
 * GET /api/applications/:id
 */
export const getApplicationById = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id);

  const application = await JobApplication.findOne({
    _id: req.params.id,
    userId: req.user._id,
  }).populate(POPULATE_RESUME);

  if (!application) {
    throw new ApiError(404, 'Application not found');
  }

  res.status(200).json({
    success: true,
    data: { application },
  });
});

/**
 * PUT /api/applications/:id
 */
export const updateApplication = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id);

  const existing = await JobApplication.findOne({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!existing) {
    throw new ApiError(404, 'Application not found');
  }

  const previousStatus = existing.status;
  const updates = { ...req.body };
  if (req.body.resumeId !== undefined) {
    updates.resumeId = await resolveOwnedResumeId(req.body.resumeId, req.user._id);
  }

  const application = await JobApplication.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { $set: updates },
    { new: true, runValidators: true }
  ).populate(POPULATE_RESUME);

  if (req.body.status && req.body.status !== previousStatus) {
    await createAndEmitNotification({
      userId: req.user._id,
      title: 'Application Status Updated',
      message: `${application.companyName} (${application.jobTitle}) moved from ${previousStatus} to ${application.status}`,
      type: 'status_changed',
      relatedId: application._id,
    });
  }

  res.status(200).json({
    success: true,
    message: 'Application updated successfully',
    data: { application },
  });
});

/**
 * DELETE /api/applications/:id
 */
export const deleteApplication = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id);

  const application = await JobApplication.findOneAndDelete({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!application) {
    throw new ApiError(404, 'Application not found');
  }

  res.status(200).json({
    success: true,
    message: 'Application deleted successfully',
  });
});
