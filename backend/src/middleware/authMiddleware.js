import { verifyAccessToken } from '../config/jwt.js';

export const authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      const err = new Error('Authentication required. Please log in.');
      err.code = 'UNAUTHORIZED';
      return next(err);
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyAccessToken(token);
    req.user = decoded;
    next();
  } catch (err) {
    err.code = 'UNAUTHORIZED';
    if (err.name === 'TokenExpiredError') {
      err.message = 'Session expired. Please log in again.';
    } else {
      err.message = 'Invalid authentication token.';
    }
    next(err);
  }
};
