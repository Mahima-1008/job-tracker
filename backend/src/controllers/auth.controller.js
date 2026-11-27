import { z } from 'zod';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { clearAuthCookie, setAuthCookie, signAuthToken } from '../utils/jwt.js';
import { isValidTimeZone } from '../utils/timezone.js';

export const registerSchema = z.object({
  name: z
    .string({ required_error: 'Name is required' })
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(80, 'Name must be at most 80 characters'),
  email: z
    .string({ required_error: 'Email is required' })
    .trim()
    .toLowerCase()
    .email('Please provide a valid email address'),
  password: z
    .string({ required_error: 'Password is required' })
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must be at most 128 characters'),
});

export const loginSchema = z.object({
  email: z
    .string({ required_error: 'Email is required' })
    .trim()
    .toLowerCase()
    .email('Please provide a valid email address'),
  password: z
    .string({ required_error: 'Password is required' })
    .min(1, 'Password is required'),
});

/**
 * POST /api/auth/register
 */
export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const user = await User.create({ name, email, password });
  const token = signAuthToken(user._id);
  setAuthCookie(res, token);

  res.status(201).json({
    success: true,
    message: 'Account created successfully',
    data: { user: user.toJSON() },
  });
});

/**
 * POST /api/auth/login
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = signAuthToken(user._id);
  setAuthCookie(res, token);

  res.status(200).json({
    success: true,
    message: 'Signed in successfully',
    data: { user: user.toJSON() },
  });
});

/**
 * POST /api/auth/logout
 */
export const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);

  res.status(200).json({
    success: true,
    message: 'Signed out successfully',
  });
});

/**
 * GET /api/auth/me
 */
export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: { user: req.user },
  });
});

export const preferencesSchema = z
  .object({
    emailRemindersEnabled: z.boolean().optional(),
    timezone: z
      .string()
      .trim()
      .refine((tz) => isValidTimeZone(tz), 'Invalid timezone')
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one preference must be provided',
  });

/**
 * PATCH /api/auth/preferences
 */
export const updatePreferences = asyncHandler(async (req, res) => {
  if (typeof req.body.emailRemindersEnabled === 'boolean') {
    req.user.emailRemindersEnabled = req.body.emailRemindersEnabled;
  }
  if (req.body.timezone) {
    req.user.timezone = req.body.timezone;
  }

  await req.user.save();

  res.status(200).json({
    success: true,
    message: 'Preferences updated successfully',
    data: { user: req.user },
  });
});
