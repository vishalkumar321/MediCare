import prisma from '../config/db.js';
import { logAction, ACTIONS } from '../services/auditService.js';
import { success, error } from '../utils/responseHelper.js';

export const getAllUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true, name: true, email: true, role: true,
        phone: true, isActive: true, createdAt: true,
        _count: {
          select: {
            familyMembers: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Add record counts separately
    const usersWithStats = await Promise.all(
      users.map(async (u) => {
        const recordCount = await prisma.healthRecord.count({
          where: { ownerId: u.id, isDeleted: false },
        });
        return { ...u, recordCount };
      })
    );

    return success(res, { users: usersWithStats });
  } catch (err) {
    return error(res, err.message);
  }
};

export const getSystemStats = async (req, res) => {
  try {
    const [totalUsers, totalRecords, totalShareTokens, totalMedications] = await Promise.all([
      prisma.user.count(),
      prisma.healthRecord.count({ where: { isDeleted: false } }),
      prisma.shareToken.count({ where: { isRevoked: false } }),
      prisma.medication.count({ where: { isActive: true } }),
    ]);

    return success(res, { totalUsers, totalRecords, totalShareTokens, totalMedications });
  } catch (err) {
    return error(res, err.message);
  }
};

export const getAllAuditLogs = async (req, res) => {
  try {
    const { action, page = 1, limit = 50 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where = action ? { action } : {};
    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        include: { actor: { select: { name: true, email: true } } },
        orderBy: { timestamp: 'desc' },
        skip,
        take: Number(limit),
      }),
      prisma.auditLog.count({ where }),
    ]);

    return success(res, { logs, total, page: Number(page), limit: Number(limit) });
  } catch (err) {
    return error(res, err.message);
  }
};

export const toggleUserActive = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!user) return error(res, 'User not found.', 404);
    if (user.role === 'ADMIN') return error(res, 'Cannot deactivate admin accounts.', 400);

    const updated = await prisma.user.update({
      where: { id: req.params.id },
      data: { isActive: !user.isActive },
      select: { id: true, name: true, email: true, isActive: true },
    });

    await logAction({
      actorId: req.user.id,
      action: user.isActive ? ACTIONS.ACCOUNT_DEACTIVATED : ACTIONS.ACCOUNT_REACTIVATED,
      entityType: 'User',
      entityId: req.params.id,
      description: `Admin ${user.isActive ? 'deactivated' : 'reactivated'} account: ${user.email}`,
      ipAddress: req.ip,
    });

    return success(res, { user: updated }, `Account ${updated.isActive ? 'activated' : 'deactivated'}.`);
  } catch (err) {
    return error(res, err.message);
  }
};
