import 'dotenv/config';
import app from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { startReminderJobs } from './jobs/reminderJob.js';

const REQUIRED_ENV_VARS = [
  'DATABASE_URL',
  'JWT_ACCESS_SECRET',
  'JWT_REFRESH_SECRET',
  'CLIENT_URL',
];

for (const envVar of REQUIRED_ENV_VARS) {
  if (!process.env[envVar]) {
    console.error(`FATAL ERROR: ${envVar} is missing in environment variables.`);
    process.exit(1);
  }
}

const PORT = process.env.PORT || 5000;
let server;

const start = async () => {
  await connectDB();
  startReminderJobs();

  server = app.listen(PORT, () => {
    console.log(`🚀 MediTrack API running on http://localhost:${PORT}`);
  });
};

const shutdown = async (signal) => {
  console.log(`\n${signal} received: closing HTTP server`);
  if (server) {
    server.close(async () => {
      console.log('HTTP server closed');
      await disconnectDB();
      process.exit(0);
    });
  } else {
    await disconnectDB();
    process.exit(0);
  }
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

start();
