import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(5001),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  CLIENT_URL: z.string().min(1).default('http://localhost:5173'),
  MONGO_URI: z.string().optional().default('mongodb://localhost:27017/jobtrack'),
  JWT_SECRET: z.string().optional().default('dev_jobtrack_secret_change_in_production'),
  JWT_EXPIRES_IN: z.string().optional().default('7d'),
  UPLOAD_DIR: z.string().optional().default('uploads'),
  MAX_FILE_SIZE_MB: z.coerce.number().positive().default(5),
  SMTP_HOST: z.string().optional().default(''),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_USER: z.string().optional().default(''),
  SMTP_PASS: z.string().optional().default(''),
  SMTP_FROM: z.string().optional().default('JobTrack <no-reply@jobtrack.local>'),
  CLOUDINARY_CLOUD_NAME: z.string().optional().default(''),
  CLOUDINARY_API_KEY: z.string().optional().default(''),
  CLOUDINARY_API_SECRET: z.string().optional().default(''),
  AI_PROVIDER: z.enum(['gemini', 'openai']).optional().default('gemini'),
  AI_API_KEY: z.string().optional().default(''),
  AI_MODEL: z.string().optional().default(''),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:', Object.keys(parsed.error.flatten().fieldErrors));
  process.exit(1);
}

if (
  parsed.data.NODE_ENV === 'production' &&
  (!parsed.data.JWT_SECRET ||
    parsed.data.JWT_SECRET === 'dev_jobtrack_secret_change_in_production' ||
    parsed.data.JWT_SECRET.length < 32)
) {
  console.error('FATAL: JWT_SECRET must be at least 32 characters and non-default in production.');
  process.exit(1);
}

export const env = parsed.data;
