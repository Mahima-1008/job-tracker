import mongoose from 'mongoose';
import { z } from 'zod';
import { JobApplication } from '../models/JobApplication.js';
import { Reminder } from '../models/Reminder.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { isValidTimeZone, zonedDateTimeToUtc } from '../utils/timezone.js';

const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

const baseReminderSchema = z.object({
  applicationId: z
    .union([
      z.string().refine((id) => mongoose.Types.ObjectId.isValid(id), 'Invalid application ID'),
      z.literal(''),
      z.null(),
    ])
    .optional(),
  title: z
    .string({ required_error: 'Reminder title is required' })
    .trim()
    .min(1, 'Reminder title is required')
    .max(140, 'Title must be at most 140 characters'),
  description: z
    .string()
    .trim()
    .max(1000, 'Description must be at most 1000 characters')
    .optional()
    .default(''),
  reminderDate: z.coerce.date({
    required_error: 'Reminder date is required',
    invalid_type_error: 'Invalid reminder date',
  }),
  reminderTime: z
    .string({ required_error: 'Reminder time is required' })
    .regex(TIME_REGEX, 'Reminder time must be in HH:MM format'),
  timezone: z
    .string()
    .trim()
    .refine((tz) => isValidTimeZone(tz), 'Invalid timezone')
    .optional(),
});

export const createReminderSchema = baseReminderSchema;

export const updateReminderSchema = baseReminderSchema
  .partial()
  .extend({
    completed: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export const completeReminderSchema = z.object({
  completed: z.boolean().optional().default(true),
});

function assertValidObjectId(id, label = 'reminder ID') {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, `Invalid ${label}`);
  }
}

async function resolveOwnedApplicationId(applicationId, userId) {
  if (!applicationId) return null;
  const app = await JobApplication.findOne({ _id: applicationId, userId });
  if (!app) {
    throw new ApiError(404, 'Associated job application not found');
  }
  return app._id;
}

const POPULATE_APP = {
  path: 'applicationId',
  select: 'companyName jobTitle status',
};

/**
 * POST /api/reminders
 */
export const createReminder = asyncHandler(async (req, res) => {
  const applicationId = await resolveOwnedApplicationId(
    req.body.applicationId,
    req.user._id
  );
  const timezone = req.body.timezone || req.user.timezone || 'UTC';
  const dueAt = zonedDateTimeToUtc(req.body.reminderDate, req.body.reminderTime, timezone);

  const created = await Reminder.create({
    userId: req.user._id,
    applicationId,
    title: req.body.title,
    description: req.body.description,
    reminderDate: req.body.reminderDate,
    reminderTime: req.body.reminderTime,
    timezone,
    dueAt,
  });

  const reminder = await Reminder.findById(created._id).populate(POPULATE_APP);

  res.status(201).json({
    success: true,
    message: 'Reminder created successfully',
    data: { reminder },
  });
});

/**
 * GET /api/reminders
 * Supports filter: all | upcoming | overdue | completed
 */
export const getReminders = asyncHandler(async (req, res) => {
  const filterParam = typeof req.query.filter === 'string' ? req.query.filter : 'all';
  const allowedFilters = ['all', 'upcoming', 'overdue', 'completed'];
  if (!allowedFilters.includes(filterParam)) {
    throw new ApiError(400, 'Invalid filter parameter');
  }

  const now = new Date();
  const query = { userId: req.user._id };

  if (filterParam === 'upcoming') {
    query.completed = false;
    query.dueAt = { $gte: now };
  } else if (filterParam === 'overdue') {
    query.completed = false;
    query.dueAt = { $lt: now };
  } else if (filterParam === 'completed') {
    query.completed = true;
  }

  if (req.query.applicationId) {
    assertValidObjectId(req.query.applicationId, 'application ID');
    query.applicationId = req.query.applicationId;
  }

  const [reminders, totalCount, upcomingCount, overdueCount, completedCount] =
    await Promise.all([
      Reminder.find(query)
        .populate(POPULATE_APP)
        .sort({ completed: 1, dueAt: 1 }),
      Reminder.countDocuments({ userId: req.user._id }),
      Reminder.countDocuments({ userId: req.user._id, completed: false, dueAt: { $gte: now } }),
      Reminder.countDocuments({ userId: req.user._id, completed: false, dueAt: { $lt: now } }),
      Reminder.countDocuments({ userId: req.user._id, completed: true }),
    ]);

  res.status(200).json({
    success: true,
    data: {
      reminders,
      counts: {
        all: totalCount,
        upcoming: upcomingCount,
        overdue: overdueCount,
        completed: completedCount,
      },
    },
  });
});

/**
 * PUT /api/reminders/:id
 */
export const updateReminder = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id);

  const existing = await Reminder.findOne({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!existing) {
    throw new ApiError(404, 'Reminder not found');
  }

  if (req.body.applicationId !== undefined) {
    existing.applicationId = await resolveOwnedApplicationId(
      req.body.applicationId,
      req.user._id
    );
  }

  if (req.body.title !== undefined) existing.title = req.body.title;
  if (req.body.description !== undefined) existing.description = req.body.description;

  const scheduleChanged =
    req.body.reminderDate !== undefined ||
    req.body.reminderTime !== undefined ||
    req.body.timezone !== undefined;

  if (req.body.reminderDate !== undefined) existing.reminderDate = req.body.reminderDate;
  if (req.body.reminderTime !== undefined) existing.reminderTime = req.body.reminderTime;
  if (req.body.timezone !== undefined) existing.timezone = req.body.timezone;

  if (scheduleChanged) {
    existing.dueAt = zonedDateTimeToUtc(
      existing.reminderDate,
      existing.reminderTime,
      existing.timezone
    );
    existing.notified = false;
    existing.notifiedAt = null;
  }

  if (typeof req.body.completed === 'boolean') {
    existing.completed = req.body.completed;
    existing.completedAt = req.body.completed ? new Date() : null;
  }

  await existing.save();

  const reminder = await Reminder.findById(existing._id).populate(POPULATE_APP);

  res.status(200).json({
    success: true,
    message: 'Reminder updated successfully',
    data: { reminder },
  });
});

/**
 * PATCH /api/reminders/:id/complete
 */
export const completeReminder = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id);

  const completed = req.body.completed ?? true;

  const reminder = await Reminder.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    {
      $set: {
        completed,
        completedAt: completed ? new Date() : null,
      },
    },
    { new: true }
  ).populate(POPULATE_APP);

  if (!reminder) {
    throw new ApiError(404, 'Reminder not found');
  }

  res.status(200).json({
    success: true,
    message: completed ? 'Reminder marked as completed' : 'Reminder reopened',
    data: { reminder },
  });
});

/**
 * DELETE /api/reminders/:id
 */
export const deleteReminder = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id);

  const deleted = await Reminder.findOneAndDelete({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!deleted) {
    throw new ApiError(404, 'Reminder not found');
  }

  res.status(200).json({
    success: true,
    message: 'Reminder deleted successfully',
  });
});
