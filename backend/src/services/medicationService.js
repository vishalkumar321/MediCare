import prisma from '../config/db.js';
import { logAction, ACTIONS } from './auditService.js';

export const getMedications = async ({ memberId, ownerId, isActive }) => {
  const where = { memberId, ownerId };
  if (isActive !== undefined) where.isActive = isActive;
  return prisma.medication.findMany({
    where,
    orderBy: { createdAt: 'desc' },
  });
};

export const getMedicationById = async (id, ownerId) => {
  const med = await prisma.medication.findFirst({ where: { id, ownerId } });
  if (!med) throw new Error('Medication not found.');
  return med;
};

export const createMedication = async ({ memberId, ownerId, body }, ipAddress) => {
  const member = await prisma.familyMember.findFirst({ where: { id: memberId, ownerId } });
  if (!member) throw new Error('Family member not found.');

  const med = await prisma.medication.create({
    data: {
      memberId,
      ownerId,
      medicineName: body.medicineName,
      dosage: body.dosage || null,
      frequency: body.frequency,
      startDate: new Date(body.startDate),
      endDate: body.endDate ? new Date(body.endDate) : null,
      reminderEnabled: body.reminderEnabled ?? false,
      reminderTimes: body.reminderTimes || [],
      notes: body.notes || null,
      isActive: true,
    },
  });

  // Generate today's reminders if enabled
  if (med.reminderEnabled && med.reminderTimes.length > 0) {
    await generateRemindersForMedication(med);
  }

  await logAction({
    actorId: ownerId,
    action: ACTIONS.MEDICATION_ADDED,
    entityType: 'Medication',
    entityId: med.id,
    description: `Added medication: ${body.medicineName} for ${member.name}`,
    ipAddress,
  });

  return med;
};

export const updateMedication = async (id, ownerId, updates) => {
  const med = await prisma.medication.findFirst({ where: { id, ownerId } });
  if (!med) throw new Error('Medication not found.');

  return prisma.medication.update({
    where: { id },
    data: {
      medicineName: updates.medicineName ?? med.medicineName,
      dosage: updates.dosage ?? med.dosage,
      frequency: updates.frequency ?? med.frequency,
      startDate: updates.startDate ? new Date(updates.startDate) : med.startDate,
      endDate: updates.endDate ? new Date(updates.endDate) : med.endDate,
      reminderEnabled: updates.reminderEnabled ?? med.reminderEnabled,
      reminderTimes: updates.reminderTimes ?? med.reminderTimes,
      notes: updates.notes ?? med.notes,
      isActive: updates.isActive ?? med.isActive,
    },
  });
};

export const deactivateMedication = async (id, ownerId) => {
  const med = await prisma.medication.findFirst({ where: { id, ownerId } });
  if (!med) throw new Error('Medication not found.');
  return prisma.medication.update({ where: { id }, data: { isActive: false } });
};

/**
 * Generates PENDING reminders for a medication for today.
 * Called when a medication is created or by the midnight cron job.
 */
export const generateRemindersForMedication = async (medication) => {
  const today = new Date();
  const remindersToCreate = [];

  for (const time of medication.reminderTimes) {
    const [hours, minutes] = time.split(':').map(Number);
    const scheduledTime = new Date(today);
    scheduledTime.setHours(hours, minutes, 0, 0);

    // Only create if the scheduled time is in the future today
    if (scheduledTime > new Date()) {
      // Check if reminder already exists for this slot today
      const existing = await prisma.reminder.findFirst({
        where: {
          medicationId: medication.id,
          scheduledTime,
        },
      });

      if (!existing) {
        remindersToCreate.push({
          medicationId: medication.id,
          memberId: medication.memberId,
          ownerId: medication.ownerId,
          scheduledTime,
          status: 'PENDING',
        });
      }
    }
  }

  if (remindersToCreate.length > 0) {
    await prisma.reminder.createMany({ data: remindersToCreate });
  }
};

/**
 * Called at midnight by cron — generates reminders for all active medications
 */
export const generateDailyReminders = async () => {
  console.log('⏰ Generating daily reminders...');
  const activeMedications = await prisma.medication.findMany({
    where: { isActive: true, reminderEnabled: true },
  });

  for (const med of activeMedications) {
    await generateRemindersForMedication(med);
  }
  console.log(`✅ Generated reminders for ${activeMedications.length} medications`);
};
