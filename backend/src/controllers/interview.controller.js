import mongoose from 'mongoose';
import { z } from 'zod';
import { INTERVIEW_TYPES, Interview } from '../models/Interview.js';
import { JobApplication } from '../models/JobApplication.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { createAndEmitNotification } from '../services/notification.service.js';

const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

const optionalUrlSchema = z
  .string()
  .trim()
  .max(500, 'Meeting link must be at most 500 characters')
  .refine(
    (val) => !val || /^https?:\/\/.+/i.test(val),
    'Meeting link must start with http:// or https://'
  )
  .optional()
  .default('');

const baseInterviewSchema = z.object({
  applicationId: z
    .string({ required_error: 'Application is required' })
    .refine((id) => mongoose.Types.ObjectId.isValid(id), 'Invalid application ID'),
  interviewTitle: z
    .string({ required_error: 'Interview title is required' })
    .trim()
    .min(1, 'Interview title is required')
    .max(140, 'Interview title must be at most 140 characters'),
  interviewType: z.enum(INTERVIEW_TYPES, {
    required_error: 'Interview type is required',
  }),
  interviewDate: z.coerce.date({
    required_error: 'Interview date is required',
    invalid_type_error: 'Invalid interview date',
  }),
  startTime: z
    .string({ required_error: 'Start time is required' })
    .regex(TIME_REGEX, 'Start time must be in HH:MM format'),
  endTime: z
    .string({ required_error: 'End time is required' })
    .regex(TIME_REGEX, 'End time must be in HH:MM format'),
  meetingLink: optionalUrlSchema,
  location: z
    .string()
    .trim()
    .max(160, 'Location must be at most 160 characters')
    .optional()
    .default(''),
  notes: z
    .string()
    .trim()
    .max(3000, 'Notes must be at most 3000 characters')
    .optional()
    .default(''),
});

export const createInterviewSchema = baseInterviewSchema.refine(
  (data) => data.endTime > data.startTime,
  {
    message: 'End time must be after start time',
    path: ['endTime'],
  }
);

export const updateInterviewSchema = baseInterviewSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

function assertValidObjectId(id, label = 'interview ID') {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, `Invalid ${label}`);
  }
}

async function assertOwnedApplication(applicationId, userId) {
  const application = await JobApplication.findOne({
    _id: applicationId,
    userId,
  });
  if (!application) {
    throw new ApiError(404, 'Associated job application not found');
  }
  return application;
}

const POPULATE_APP = {
  path: 'applicationId',
  select: 'companyName jobTitle status location',
};

/**
 * POST /api/interviews
 */
export const createInterview = asyncHandler(async (req, res) => {
  await assertOwnedApplication(req.body.applicationId, req.user._id);

  const created = await Interview.create({
    ...req.body,
    userId: req.user._id,
  });

  const interview = await Interview.findById(created._id).populate(POPULATE_APP);

  const company = interview.applicationId?.companyName || 'Application';
  await createAndEmitNotification({
    userId: req.user._id,
    title: 'Interview Scheduled',
    message: `${company}: ${interview.interviewTitle} (${interview.interviewType}) at ${interview.startTime}`,
    type: 'interview_created',
    relatedId: interview._id,
  });

  res.status(201).json({
    success: true,
    message: 'Interview scheduled successfully',
    data: { interview },
  });
});

/**
 * GET /api/interviews
 */
export const getInterviews = asyncHandler(async (req, res) => {
  const { interviewType, applicationId, from, to } = req.query;
  const filter = { userId: req.user._id };

  if (interviewType) {
    if (!INTERVIEW_TYPES.includes(interviewType)) {
      throw new ApiError(400, 'Invalid interview type filter');
    }
    filter.interviewType = interviewType;
  }

  if (applicationId) {
    assertValidObjectId(applicationId, 'application ID');
    filter.applicationId = applicationId;
  }

  if (from || to) {
    filter.interviewDate = {};
    if (from) {
      const fromDate = new Date(from);
      if (Number.isNaN(fromDate.getTime())) {
        throw new ApiError(400, 'Invalid from date');
      }
      filter.interviewDate.$gte = fromDate;
    }
    if (to) {
      const toDate = new Date(to);
      if (Number.isNaN(toDate.getTime())) {
        throw new ApiError(400, 'Invalid to date');
      }
      filter.interviewDate.$lte = toDate;
    }
  }

  const interviews = await Interview.find(filter)
    .populate(POPULATE_APP)
    .sort({ interviewDate: 1, startTime: 1 });

  res.status(200).json({
    success: true,
    data: { interviews },
  });
});

/**
 * GET /api/interviews/:id
 */
export const getInterviewById = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id);

  const interview = await Interview.findOne({
    _id: req.params.id,
    userId: req.user._id,
  }).populate(POPULATE_APP);

  if (!interview) {
    throw new ApiError(404, 'Interview not found');
  }

  res.status(200).json({
    success: true,
    data: { interview },
  });
});

/**
 * PUT /api/interviews/:id
 */
export const updateInterview = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id);

  const existing = await Interview.findOne({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!existing) {
    throw new ApiError(404, 'Interview not found');
  }

  if (req.body.applicationId) {
    await assertOwnedApplication(req.body.applicationId, req.user._id);
  }

  const nextStartTime = req.body.startTime ?? existing.startTime;
  const nextEndTime = req.body.endTime ?? existing.endTime;
  if (nextEndTime <= nextStartTime) {
    throw new ApiError(400, 'End time must be after start time');
  }

  Object.assign(existing, req.body);
  await existing.save();

  const interview = await Interview.findById(existing._id).populate(POPULATE_APP);

  const company = interview.applicationId?.companyName || 'Application';
  await createAndEmitNotification({
    userId: req.user._id,
    title: 'Interview Updated',
    message: `${company}: ${interview.interviewTitle} schedule details updated`,
    type: 'interview_updated',
    relatedId: interview._id,
  });

  res.status(200).json({
    success: true,
    message: 'Interview updated successfully',
    data: { interview },
  });
});

/**
 * DELETE /api/interviews/:id
 */
export const deleteInterview = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id);

  const deleted = await Interview.findOneAndDelete({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!deleted) {
    throw new ApiError(404, 'Interview not found');
  }

  res.status(200).json({
    success: true,
    message: 'Interview deleted successfully',
  });
});
