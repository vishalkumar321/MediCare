import { Router } from 'express';
import { createToken, getTokens, revokeToken, accessShared } from '../controllers/shareController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { shareTokenValidator } from '../middleware/validationMiddleware.js';

const router = Router();

// Public route — no auth
router.get('/shared/:token', accessShared);

// Protected routes
router.post('/', authenticate, shareTokenValidator, createToken);
router.get('/', authenticate, getTokens);
router.delete('/:id', authenticate, revokeToken);

export default router;
