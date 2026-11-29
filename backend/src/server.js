import http from 'node:http';
import app from './app.js';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { initSocketServer } from './config/socket.js';
import { startReminderScheduler } from './services/reminderScheduler.service.js';

const server = http.createServer(app);

async function startServer() {
  await connectDB();
  initSocketServer(server);
  startReminderScheduler();

  server.listen(env.PORT, () => {
    console.log(`JobTrack backend listening on http://localhost:${env.PORT} (${env.NODE_ENV})`);
  });
}

startServer();
