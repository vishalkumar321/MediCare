import prisma from '../config/db.js';
import { fileToBase64, validateFile } from '../utils/fileValidator.js';
import { logAction, ACTIONS } from './auditService.js';

export const getRecords = async ({ memberId, ownerId, recordType, startDate, endDate, search, sortBy = 'recordDate', sortOrder = 'desc' }) => {
  const where = {
    memberId,
    ownerId,
    isDeleted: false,
  };

  if (recordType) where.recordType = recordType;

  if (startDate || endDate) {
    where.recordDate = {};
    if (startDate) where.recordDate.gte = new Date(startDate);
    if (endDate) where.recordDate.lte = new Date(endDate);
  }

  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { doctorName: { contains: search, mode: 'insensitive' } },
      { hospitalName: { contains: search, mode: 'insensitive' } },
      { tags: { has: search } },
    ];
  }

  const validSortFields = ['recordDate', 'createdAt', 'recordType'];
  const orderBy = validSortFields.includes(sortBy)
    ? { [sortBy]: sortOrder }
    : { recordDate: 'desc' };

  return prisma.healthRecord.findMany({
    where,
    orderBy,
    select: {
      id: true, memberId: true, recordType: true, title: true,
      doctorName: true, hospitalName: true, recordDate: true,
      notes: true, fileName: true, fileType: true, fileSize: true,
      tags: true, createdAt: true, updatedAt: true,
      // Omit fileData in list view for performance
    },
  });
};

export const getRecordById = async (recordId, ownerId) => {
  const record = await prisma.healthRecord.findFirst({
    where: { id: recordId, ownerId, isDeleted: false },
  });
  if (!record) throw new Error('Record not found.');
  return record;
};

export const createRecord = async ({ memberId, ownerId, body, file }, ipAddress) => {
  // Verify member belongs to owner
  const member = await prisma.familyMember.findFirst({
    where: { id: memberId, ownerId },
  });
  if (!member) throw new Error('Family member not found.');

  let fileFields = {};
  if (file) {
    const validation = validateFile(file);
    if (!validation.valid) throw new Error(validation.error);
    fileFields = fileToBase64(file);
  }

  const record = await prisma.healthRecord.create({
    data: {
      memberId,
      ownerId,
      recordType: body.recordType,
      title: body.title,
      doctorName: body.doctorName || null,
      hospitalName: body.hospitalName || null,
      recordDate: new Date(body.recordDate),
      notes: body.notes || null,
      tags: body.tags ? JSON.parse(body.tags) : [],
      ...fileFields,
    },
  });

  await logAction({
    actorId: ownerId,
    action: ACTIONS.RECORD_UPLOADED,
    entityType: 'HealthRecord',
    entityId: record.id,
    description: `Uploaded record: ${body.title} for member ${member.name}`,
    ipAddress,
  });

  return record;
};

export const updateRecord = async (recordId, ownerId, updates) => {
  const record = await prisma.healthRecord.findFirst({
    where: { id: recordId, ownerId, isDeleted: false },
  });
  if (!record) throw new Error('Record not found.');

  return prisma.healthRecord.update({
    where: { id: recordId },
    data: {
      title: updates.title ?? record.title,
      doctorName: updates.doctorName ?? record.doctorName,
      hospitalName: updates.hospitalName ?? record.hospitalName,
      recordDate: updates.recordDate ? new Date(updates.recordDate) : record.recordDate,
      notes: updates.notes ?? record.notes,
      tags: updates.tags ?? record.tags,
      recordType: updates.recordType ?? record.recordType,
    },
  });
};

export const softDeleteRecord = async (recordId, ownerId, ipAddress) => {
  const record = await prisma.healthRecord.findFirst({
    where: { id: recordId, ownerId, isDeleted: false },
  });
  if (!record) throw new Error('Record not found.');

  await prisma.healthRecord.update({
    where: { id: recordId },
    data: { isDeleted: true },
  });

  await logAction({
    actorId: ownerId,
    action: ACTIONS.RECORD_DELETED,
    entityType: 'HealthRecord',
    entityId: recordId,
    description: `Soft-deleted record: ${record.title}`,
    ipAddress,
  });
};

export const globalSearch = async (ownerId, search) => {
  return prisma.healthRecord.findMany({
    where: {
      ownerId,
      isDeleted: false,
      OR: [
        { title: { contains: search, mode: 'insensitive' } },
        { doctorName: { contains: search, mode: 'insensitive' } },
        { hospitalName: { contains: search, mode: 'insensitive' } },
        { tags: { has: search } },
      ],
    },
    select: {
      id: true, memberId: true, recordType: true, title: true,
      doctorName: true, hospitalName: true, recordDate: true,
      tags: true, createdAt: true,
      member: { select: { name: true, relation: true } },
    },
    orderBy: { recordDate: 'desc' },
  });
};
