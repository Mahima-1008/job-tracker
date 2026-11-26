import { ApiError } from '../utils/ApiError.js';

/**
 * Validates req.body against a Zod schema and replaces req.body with parsed data.
 */
export function validateBody(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const fieldErrors = result.error.flatten().fieldErrors;
      const firstMessage =
        Object.values(fieldErrors).flat()[0] || 'Validation failed';
      return next(new ApiError(400, firstMessage, fieldErrors));
    }
    req.body = result.data;
    next();
  };
}
