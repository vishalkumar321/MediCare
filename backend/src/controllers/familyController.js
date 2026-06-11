import prisma from '../config/db.js';
import { logAction, ACTIONS } from '../services/auditService.js';
import { success, error } from '../utils/responseHelper.js';

export const getFamilyMembers = async (req, res) => {
  try {
    const members = await prisma.familyMember.findMany({
      where: { ownerId: req.user.id },
      orderBy: { createdAt: 'asc' },
      include: {
        _count: {
          select: {
            records: { where: { isDeleted: false } },
            medications: { where: { isActive: true } },
          },
        },
      },
    });
    return success(res, { members });
  } catch (err) {
    return error(res, err.message);
  }
};

export const createFamilyMember = async (req, res) => {
  try {
    const { name, relation, dateOfBirth, bloodGroup } = req.body;

    // Prevent duplicate SELF
    if (relation === 'SELF') {
      const existing = await prisma.familyMember.findFirst({
        where: { ownerId: req.user.id, relation: 'SELF' },
      });
      if (existing) return error(res, 'A SELF profile already exists.', 409);
    }

    const member = await prisma.familyMember.create({
      data: {
        ownerId: req.user.id,
        name,
        relation,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
        bloodGroup: bloodGroup || null,
      },
    });

    await logAction({
      actorId: req.user.id,
      action: ACTIONS.FAMILY_MEMBER_ADDED,
      entityType: 'FamilyMember',
      entityId: member.id,
      description: `Added family member: ${name} (${relation})`,
      ipAddress: req.ip,
    });

    return success(res, { member }, 'Family member added.', 201);
  } catch (err) {
    return error(res, err.message);
  }
};

export const updateFamilyMember = async (req, res) => {
  try {
    const member = await prisma.familyMember.findFirst({
      where: { id: req.params.id, ownerId: req.user.id },
    });
    if (!member) return error(res, 'Family member not found.', 404);

    const { name, dateOfBirth, bloodGroup } = req.body;
    const updated = await prisma.familyMember.update({
      where: { id: req.params.id },
      data: {
        name: name ?? member.name,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : member.dateOfBirth,
        bloodGroup: bloodGroup ?? member.bloodGroup,
      },
    });
    return success(res, { member: updated }, 'Family member updated.');
  } catch (err) {
    return error(res, err.message);
  }
};

export const deleteFamilyMember = async (req, res) => {
  try {
    const member = await prisma.familyMember.findFirst({
      where: { id: req.params.id, ownerId: req.user.id },
    });
    if (!member) return error(res, 'Family member not found.', 404);
    if (member.relation === 'SELF') return error(res, 'Cannot delete your own profile.', 400);

    await prisma.familyMember.delete({ where: { id: req.params.id } });
    return success(res, null, 'Family member removed.');
  } catch (err) {
    return error(res, err.message);
  }
};
