import bcrypt from 'bcryptjs';
import prisma from '../config/db.js';
import { generateAccessToken, generateRefreshToken } from '../config/jwt.js';
import { logAction, ACTIONS } from './auditService.js';

export const registerUser = async ({ name, email, password, phone }, ipAddress) => {
  const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (existing) {
    const error = new Error('Email already registered.');
    error.code = 'CONFLICT';
    throw error;
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: { name, email: email.toLowerCase(), passwordHash, phone },
    select: { id: true, name: true, email: true, role: true, phone: true, createdAt: true },
  });

  await prisma.familyMember.create({
    data: {
      ownerId: user.id,
      name: user.name,
      relation: 'SELF',
    },
  });

  await logAction({
    actorId: user.id,
    action: ACTIONS.REGISTER,
    entityType: 'User',
    entityId: user.id,
    description: `New user registered: ${user.email}`,
    ipAddress,
  });

  const payload = { id: user.id, role: user.role };
  return { 
    user, 
    accessToken: generateAccessToken(payload),
    refreshToken: generateRefreshToken(payload),
  };
};

export const loginUser = async ({ email, password }, ipAddress) => {
  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });

  if (!user) {
    throw new Error('Invalid email or password.');
  }

  if (!user.isActive) {
    const error = new Error('Your account has been deactivated. Contact support.');
    error.status = 403;
    throw error;
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    throw new Error('Invalid email or password.');
  }

  await logAction({
    actorId: user.id,
    action: ACTIONS.LOGIN,
    entityType: 'User',
    entityId: user.id,
    description: `User logged in`,
    ipAddress,
  });

  const { passwordHash, ...safeUser } = user;
  const payload = { id: user.id, role: user.role };
  
  return { 
    user: safeUser, 
    accessToken: generateAccessToken(payload),
    refreshToken: generateRefreshToken(payload),
  };
};

export const getCurrentUser = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true, name: true, email: true, role: true,
      phone: true, isActive: true, createdAt: true,
    },
  });
  if (!user) throw new Error('User not found.');
  return user;
};
