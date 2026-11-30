import mongoose from 'mongoose';

/**
 * Returns server and database health status.
 */
export function getHealth(_req, res) {
  const dbReady = mongoose.connection.readyState === 1;

  res.status(200).json({
    success: true,
    message: 'JobTrack API is running',
    database: dbReady ? 'connected' : 'disconnected',
  });
}
