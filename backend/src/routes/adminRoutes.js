import { Router } from 'express';
import { getAllUsers, getSystemStats, getAllAuditLogs, toggleUserActive } from '../controllers/adminController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { requireAdmin } from '../middleware/roleMiddleware.js';

const router = Router();

router.use(authenticate, requireAdmin);

router.get('/users', getAllUsers);
router.get('/stats', getSystemStats);
router.get('/audit-logs', getAllAuditLogs);
router.put('/users/:id/toggle-active', toggleUserActive);

export default router;
