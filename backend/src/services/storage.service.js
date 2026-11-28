import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { v2 as cloudinary } from 'cloudinary';
import { env } from '../config/env.js';

export function isCloudinaryConfigured() {
  return Boolean(
    env.CLOUDINARY_CLOUD_NAME &&
      env.CLOUDINARY_API_KEY &&
      env.CLOUDINARY_API_SECRET
  );
}

function getUploadRootDir() {
  return path.resolve(process.cwd(), env.UPLOAD_DIR);
}

/**
 * Stores a validated PDF buffer in Cloudinary (if configured) or private backend/uploads/.
 * Never stores files inside the public frontend folder.
 */
export async function storeResumeFile({ buffer, originalName, userId }) {
  if (isCloudinaryConfigured()) {
    cloudinary.config({
      cloud_name: env.CLOUDINARY_CLOUD_NAME,
      api_key: env.CLOUDINARY_API_KEY,
      api_secret: env.CLOUDINARY_API_SECRET,
      secure: true,
    });

    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: `jobtrack/resumes/${userId}`,
          resource_type: 'raw',
          format: 'pdf',
          use_filename: false,
          unique_filename: true,
        },
        (err, uploaded) => {
          if (err) return reject(err);
          resolve(uploaded);
        }
      );
      stream.end(buffer);
    });

    return {
      storageProvider: 'cloudinary',
      storageKey: result.public_id,
      fileUrl: result.secure_url,
    };
  }

  // Fallback: private backend/uploads directory (served only via authenticated download endpoint)
  const uploadDir = getUploadRootDir();
  await fs.mkdir(uploadDir, { recursive: true });

  const safeExt = path.extname(originalName).toLowerCase() === '.pdf' ? '.pdf' : '.pdf';
  const storageKey = `${userId}_${Date.now()}_${crypto.randomBytes(6).toString('hex')}${safeExt}`;
  const fullPath = path.join(uploadDir, storageKey);

  await fs.writeFile(fullPath, buffer);

  return {
    storageProvider: 'local',
    storageKey,
    fileUrl: '', // Populated with /api/resumes/:id/download after DB record is created
  };
}

/**
 * Deletes a stored resume file from Cloudinary or local private storage.
 */
export async function removeStoredResumeFile({ storageProvider, storageKey }) {
  if (!storageKey) return;

  if (storageProvider === 'cloudinary' && isCloudinaryConfigured()) {
    cloudinary.config({
      cloud_name: env.CLOUDINARY_CLOUD_NAME,
      api_key: env.CLOUDINARY_API_KEY,
      api_secret: env.CLOUDINARY_API_SECRET,
      secure: true,
    });
    await cloudinary.uploader.destroy(storageKey, { resource_type: 'raw' });
    return;
  }

  const uploadDir = getUploadRootDir();
  const fullPath = path.resolve(uploadDir, path.basename(storageKey));
  await fs.unlink(fullPath).catch((err) => {
    if (err.code !== 'ENOENT') throw err;
  });
}

/**
 * Reads a locally stored resume file for authenticated download.
 */
export async function readLocalResumeFile(storageKey) {
  const uploadDir = getUploadRootDir();
  const fullPath = path.resolve(uploadDir, path.basename(storageKey));
  return fs.readFile(fullPath);
}
