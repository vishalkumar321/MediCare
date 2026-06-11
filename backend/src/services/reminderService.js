import prisma from '../config/db.js';

/**
 * Processes all PENDING reminders whose scheduled_time <= now
 * and whose associated medication is still active.
 * Called every minute by the cron job.
 */
export const processPendingReminders = async () => {
  const now = new Date();

  try {
    const dueReminders = await prisma.reminder.findMany({
      where: {
        status: 'PENDING',
        scheduledTime: { lte: now },
        medication: { isActive: true },
      },
      include: {
        medication: { select: { medicineName: true, dosage: true } },
        member: { select: { name: true } },
      },
    });

    if (dueReminders.length === 0) return;

    const ids = dueReminders.map((r) => r.id);

    // Mark all as SENT and unread (visible in notification bell)
    await prisma.reminder.updateMany({
      where: { id: { in: ids } },
      data: { status: 'SENT', isRead: false },
    });

    console.log(`🔔 Processed ${dueReminders.length} reminder(s)`);
  } catch (err) {
    console.error('Reminder processing error:', err.message);
  }
};

export const getUnreadNotifications = async (ownerId) => {
  return prisma.reminder.findMany({
    where: { ownerId, status: 'SENT', isRead: false },
    include: {
      medication: { select: { medicineName: true, dosage: true, frequency: true } },
      member: { select: { name: true } },
    },
    orderBy: { scheduledTime: 'desc' },
  });
};

export const markNotificationRead = async (reminderId, ownerId) => {
  const reminder = await prisma.reminder.findFirst({
    where: { id: reminderId, ownerId },
  });
  if (!reminder) throw new Error('Notification not found.');

  return prisma.reminder.update({
    where: { id: reminderId },
    data: { isRead: true },
  });
};

export const markAllNotificationsRead = async (ownerId) => {
  return prisma.reminder.updateMany({
    where: { ownerId, isRead: false },
    data: { isRead: true },
  });
};
