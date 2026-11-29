// Set isolated test environment BEFORE importing app or env
process.env.NODE_ENV = 'test';
process.env.MONGO_URI = 'mongodb://localhost:27017/jobtrack_test';
process.env.JWT_SECRET = 'test_only_jwt_secret_for_vitest_suite_12345';
process.env.UPLOAD_DIR = 'uploads_test';
process.env.CLOUDINARY_CLOUD_NAME = '';
process.env.CLOUDINARY_API_KEY = '';
process.env.CLOUDINARY_API_SECRET = '';

import fs from 'node:fs/promises';
import path from 'node:path';
import mongoose from 'mongoose';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { connectDB } from '../src/config/db.js';

beforeAll(async () => {
  await connectDB();
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  await Promise.all(
    Object.values(collections).map((collection) => collection.deleteMany({}))
  );
});

afterAll(async () => {
  const testUploadDir = path.resolve(process.cwd(), 'uploads_test');
  await fs.rm(testUploadDir, { recursive: true, force: true }).catch(() => {});
  await mongoose.connection.dropDatabase().catch(() => {});
  await mongoose.disconnect();
});
