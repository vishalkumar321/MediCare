import crypto from 'crypto';
import prisma from '../config/db.js';
import { logAction, ACTIONS } from './auditService.js';

export const createToken = async ({ ownerId, memberId, expiresIn = 24, maxAccessCount = 3 }, ipAddress) => {
  const member = await prisma.familyMember.findFirst({ where: { id: memberId, ownerId } });
  if (!member) throw new Error('Family member not found.');

  const expiresAt = new Date(Date.now() + parseInt(expiresIn) * 60 * 60 * 1000);
  const token = crypto.randomBytes(32).toString('hex');

  const shareToken = await prisma.shareToken.create({
    data: {
      ownerId,
      memberId,
      token,
      expiresAt,
      maxAccessCount: Number(maxAccessCount),
      isRevoked: false,
      createdById: ownerId,
    },
  });

  await logAction({
    actorId: ownerId,
    action: ACTIONS.SHARE_TOKEN_CREATED,
    entityType: 'ShareToken',
    entityId: shareToken.id,
    description: `Share token created for ${member.name}, expires in ${expiresIn}h`,
    ipAddress,
  });

  return shareToken;
};

export const getOwnerTokens = async (ownerId) => {
  const tokens = await prisma.shareToken.findMany({
    where: { ownerId },
    orderBy: { createdAt: 'desc' },
    include: { member: { select: { name: true, relation: true } } },
  });

  return tokens.map((t) => ({
    ...t,
    status: getTokenStatus(t),
  }));
};

export const revokeToken = async (tokenId, ownerId, ipAddress) => {
  const token = await prisma.shareToken.findFirst({ where: { id: tokenId, ownerId } });
  if (!token) throw new Error('Share token not found.');
  if (token.isRevoked) throw new Error('Token is already revoked.');

  await prisma.shareToken.update({ where: { id: tokenId }, data: { isRevoked: true } });

  await logAction({
    actorId: ownerId,
    action: ACTIONS.SHARE_TOKEN_REVOKED,
    entityType: 'ShareToken',
    entityId: tokenId,
    description: `Share token revoked`,
    ipAddress,
  });
};

export const accessSharedRecords = async (token, ipAddress) => {
  return await prisma.$transaction(async (tx) => {
    const shareToken = await tx.shareToken.findUnique({
      where: { token },
      include: {
        member: {
          select: {
            id: true, name: true, relation: true,
            bloodGroup: true, dateOfBirth: true,
            records: {
              where: { isDeleted: false },
              select: {
                id: true, recordType: true, title: true,
                doctorName: true, hospitalName: true, recordDate: true,
                notes: true, fileName: true, fileType: true,
                fileSize: true, tags: true, fileData: true, createdAt: true,
              },
              orderBy: { recordDate: 'desc' },
            },
            medications: {
              where: { isActive: true },
              select: {
                id: true, medicineName: true, dosage: true,
                frequency: true, startDate: true, endDate: true,
              },
              orderBy: { createdAt: 'desc' },
            },
          },
        },
      },
    });

    if (!shareToken) throw new Error('INVALID');

    const status = getTokenStatus(shareToken);
    if (status !== 'active') throw new Error(status.toUpperCase());

    const updatedToken = await tx.shareToken.update({
      where: { id: shareToken.id },
      data: {
        accessCount: { increment: 1 },
        accessedAt: new Date(),
      },
    });

    await tx.auditLog.create({
      data: {
        actorId: shareToken.ownerId,
        action: ACTIONS.SHARE_TOKEN_ACCESSED,
        entityType: 'ShareToken',
        entityId: shareToken.id,
        description: `Shared records accessed from IP: ${ipAddress}`,
        ipAddress,
      }
    });

    return {
      member: shareToken.member,
      expiresAt: updatedToken.expiresAt,
      accessCount: updatedToken.accessCount,
      maxAccessCount: updatedToken.maxAccessCount,
    };
  });
};

const getTokenStatus = (token) => {
  if (token.isRevoked) return 'revoked';
  if (new Date() > token.expiresAt) return 'expired';
  if (token.accessCount >= token.maxAccessCount) return 'expired';
  return 'active';
};
