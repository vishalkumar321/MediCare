import * as authService from '../services/authService.js';
import { logAction, ACTIONS } from '../services/auditService.js';
import { COOKIE_OPTIONS, verifyRefreshToken, generateAccessToken } from '../config/jwt.js';

export const register = async (req, res, next) => {
  try {
    const { user, accessToken, refreshToken } = await authService.registerUser(req.body, req.ip);
    res.cookie('refreshToken', refreshToken, COOKIE_OPTIONS);
    res.status(201).json({ success: true, message: 'Account created successfully.', data: { user, accessToken } });
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const { user, accessToken, refreshToken } = await authService.loginUser(req.body, req.ip);
    res.cookie('refreshToken', refreshToken, COOKIE_OPTIONS);
    res.status(200).json({ success: true, message: 'Logged in successfully.', data: { user, accessToken } });
  } catch (err) {
    next(err);
  }
};

export const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.cookies;
    if (!refreshToken) {
      const error = new Error('No refresh token provided.');
      error.code = 'UNAUTHORIZED';
      throw error;
    }

    const decoded = verifyRefreshToken(refreshToken);
    const user = await authService.getCurrentUser(decoded.id);

    if (!user.isActive) {
      const error = new Error('Account deactivated.');
      error.status = 403;
      throw error;
    }

    const payload = { id: user.id, role: user.role };
    const accessToken = generateAccessToken(payload);

    res.status(200).json({ success: true, data: { accessToken } });
  } catch (err) {
    res.clearCookie('refreshToken');
    next(err);
  }
};

export const logout = async (req, res, next) => {
  try {
    if (req.user) {
      await logAction({
        actorId: req.user.id,
        action: ACTIONS.LOGOUT,
        entityType: 'User',
        entityId: req.user.id,
        description: 'User logged out',
        ipAddress: req.ip,
      });
    }
    res.clearCookie('refreshToken');
    res.status(200).json({ success: true, message: 'Logged out successfully.' });
  } catch (err) {
    next(err);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const user = await authService.getCurrentUser(req.user.id);
    res.status(200).json({ success: true, data: { user } });
  } catch (err) {
    next(err);
  }
};
