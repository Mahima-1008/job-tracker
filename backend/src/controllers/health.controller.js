/**
 * Returns server health status.
 */
export function getHealth(_req, res) {
  res.status(200).json({
    success: true,
    message: 'JobTrack API is running',
  });
}
