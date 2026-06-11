import { Router } from 'express';
import { register, login, refresh, logout, getMe } from '../controllers/authController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { loginLimiter } from '../middleware/rateLimiter.js';
import { registerValidator } from '../middleware/validationMiddleware.js';

const router = Router();

router.post('/register', registerValidator, register);
router.post('/login', loginLimiter, login);
router.post('/refresh', refresh);
router.post('/logout', authenticate, logout);
router.get('/me', authenticate, getMe);

export default router;
