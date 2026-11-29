import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    setupFiles: ['./tests/setup.js'],
    fileParallelism: false,
    testTimeout: 15000,
    env: {
      NODE_ENV: 'test',
      MONGO_URI: 'mongodb://localhost:27017/jobtrack_test',
      JWT_SECRET: 'test_only_jwt_secret_for_vitest_suite_12345',
      UPLOAD_DIR: 'uploads_test',
      CLOUDINARY_CLOUD_NAME: '',
      CLOUDINARY_API_KEY: '',
      CLOUDINARY_API_SECRET: '',
    },
  },
});
