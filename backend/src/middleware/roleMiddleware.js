import { error } from '../utils/responseHelper.js';

export const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'ADMIN') {
    return error(res, 'Access denied. Admin privileges required.', 403);
  }
  next();
};
