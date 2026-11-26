import mongoose from 'mongoose';
import { env } from './env.js';

/**
 * Connects to MongoDB using the configured MONGO_URI.
 */
export async function connectDB() {
  try {
    const conn = await mongoose.connect(env.MONGO_URI);
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  }
}
