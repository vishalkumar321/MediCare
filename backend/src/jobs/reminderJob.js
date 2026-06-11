import cron from 'node-cron';
import { processPendingReminders } from '../services/reminderService.js';
import { generateDailyReminders } from '../services/medicationService.js';

export const startReminderJobs = () => {
  // Every minute — process PENDING reminders that are due
  cron.schedule('* * * * *', async () => {
    await processPendingReminders();
  });

  // Every day at midnight — generate PENDING reminders for all active medications
  cron.schedule('0 0 * * *', async () => {
    await generateDailyReminders();
  });

  console.log('⏰ Reminder cron jobs started');
};
