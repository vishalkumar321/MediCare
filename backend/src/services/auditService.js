import prisma from '../config/db.js';

/**
 * Logs an action to the audit trail — APPEND ONLY, never updated or deleted.
 */
export const logAction = async ({
  actorId,
  action,
  entityType,
  entityId = null,
  description = null,
  ipAddress = null,
}) => {
  try {
    await prisma.auditLog.create({
      data: {
        actorId,
        action,
        entityType,
        entityId,
        description,
        ipAddress,
      },
    });
  } catch (err) {
    // Audit log failures should never crash the main request
    console.error('Audit log error:', err.message);
  }
};

export const ACTIONS = {
  LOGIN: 'LOGIN',
  LOGOUT: 'LOGOUT',
  REGISTER: 'REGISTER',
  RECORD_UPLOADED: 'RECORD_UPLOADED',
  RECORD_DELETED: 'RECORD_DELETED',
  SHARE_TOKEN_CREATED: 'SHARE_TOKEN_CREATED',
  SHARE_TOKEN_REVOKED: 'SHARE_TOKEN_REVOKED',
  SHARE_TOKEN_ACCESSED: 'SHARE_TOKEN_ACCESSED',
  MEDICATION_ADDED: 'MEDICATION_ADDED',
  FAMILY_MEMBER_ADDED: 'FAMILY_MEMBER_ADDED',
  ACCOUNT_DEACTIVATED: 'ACCOUNT_DEACTIVATED',
  ACCOUNT_REACTIVATED: 'ACCOUNT_REACTIVATED',
};
