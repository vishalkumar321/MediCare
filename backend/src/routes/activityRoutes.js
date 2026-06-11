import { Router } from 'express';
import prisma from '../config/db.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { success, error } from '../utils/responseHelper.js';

const router = Router();

router.use(authenticate);

router.get('/', async (req, res) => {
  try {
    const { action, page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const where = { actorId: req.user.id };
    if (action) where.action = action;

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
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
});

export default router;
