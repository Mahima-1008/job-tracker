import mongoose from 'mongoose';
import { z } from 'zod';
import { InterviewNote, NOTE_CATEGORIES } from '../models/InterviewNote.js';
import { JobApplication } from '../models/JobApplication.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const baseNoteSchema = z.object({
  applicationId: z
    .union([
      z.string().refine((id) => mongoose.Types.ObjectId.isValid(id), 'Invalid application ID'),
      z.literal(''),
      z.null(),
    ])
    .optional(),
  title: z
    .string({ required_error: 'Title is required' })
    .trim()
    .min(1, 'Title is required')
    .max(160, 'Title must be at most 160 characters'),
  content: z
    .string({ required_error: 'Content is required' })
    .trim()
    .min(1, 'Content is required')
    .max(20000, 'Content must be at most 20000 characters'),
  category: z.enum(NOTE_CATEGORIES).optional().default('General Notes'),
});

export const createNoteSchema = baseNoteSchema;

export const updateNoteSchema = baseNoteSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function assertValidObjectId(id, label = 'note ID') {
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
 * POST /api/notes
 */
export const createNote = asyncHandler(async (req, res) => {
  const applicationId = await resolveOwnedApplicationId(
    req.body.applicationId,
    req.user._id
  );

  const created = await InterviewNote.create({
    userId: req.user._id,
    applicationId,
    title: req.body.title,
    content: req.body.content,
    category: req.body.category,
  });

  const note = await InterviewNote.findById(created._id).populate(POPULATE_APP);

  res.status(201).json({
    success: true,
    message: 'Note created successfully',
    data: { note },
  });
});

/**
 * GET /api/notes
 */
export const getNotes = asyncHandler(async (req, res) => {
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const applicationId =
    typeof req.query.applicationId === 'string' ? req.query.applicationId.trim() : '';

  const filter = { userId: req.user._id };

  if (category) {
    if (!NOTE_CATEGORIES.includes(category)) {
      throw new ApiError(400, 'Invalid category filter');
    }
    filter.category = category;
  }

  if (applicationId) {
    assertValidObjectId(applicationId, 'application ID');
    filter.applicationId = applicationId;
  }

  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ title: regex }, { content: regex }];
  }

  const notes = await InterviewNote.find(filter)
    .populate(POPULATE_APP)
    .sort({ updatedAt: -1 });

  res.status(200).json({
    success: true,
    data: { notes },
  });
});

/**
 * GET /api/notes/:id
 */
export const getNoteById = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id);

  const note = await InterviewNote.findOne({
    _id: req.params.id,
    userId: req.user._id,
  }).populate(POPULATE_APP);

  if (!note) {
    throw new ApiError(404, 'Note not found');
  }

  res.status(200).json({
    success: true,
    data: { note },
  });
});

/**
 * PUT /api/notes/:id
 */
export const updateNote = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id);

  const existing = await InterviewNote.findOne({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!existing) {
    throw new ApiError(404, 'Note not found');
  }

  if (req.body.applicationId !== undefined) {
    existing.applicationId = await resolveOwnedApplicationId(
      req.body.applicationId,
      req.user._id
    );
  }
  if (req.body.title !== undefined) existing.title = req.body.title;
  if (req.body.content !== undefined) existing.content = req.body.content;
  if (req.body.category !== undefined) existing.category = req.body.category;

  await existing.save();

  const note = await InterviewNote.findById(existing._id).populate(POPULATE_APP);

  res.status(200).json({
    success: true,
    message: 'Note updated successfully',
    data: { note },
  });
});

/**
 * DELETE /api/notes/:id
 */
export const deleteNote = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id);

  const deleted = await InterviewNote.findOneAndDelete({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!deleted) {
    throw new ApiError(404, 'Note not found');
  }

  res.status(200).json({
    success: true,
    message: 'Note deleted successfully',
  });
});
