import * as shareService from '../services/shareService.js';
import { success, error } from '../utils/responseHelper.js';

export const createToken = async (req, res) => {
  try {
    const { memberId, duration, maxAccessCount } = req.body;
    const token = await shareService.createToken({
      ownerId: req.user.id,
      memberId,
      duration,
      maxAccessCount,
    }, req.ip);
    return success(res, { token }, 'Share link created.', 201);
  } catch (err) {
    return error(res, err.message, 400);
  }
};

export const getTokens = async (req, res) => {
  try {
    const tokens = await shareService.getOwnerTokens(req.user.id);
    return success(res, { tokens });
  } catch (err) {
    return error(res, err.message);
  }
};

export const revokeToken = async (req, res) => {
  try {
    await shareService.revokeToken(req.params.id, req.user.id, req.ip);
    return success(res, null, 'Share link revoked.');
  } catch (err) {
    return error(res, err.message, 400);
  }
};

export const accessShared = async (req, res) => {
  try {
    const data = await shareService.accessSharedRecords(req.params.token, req.ip);
    return success(res, data);
  } catch (err) {
    const msg = err.message;
    if (msg === 'EXPIRED' || msg === 'REVOKED') {
      return error(res, 'This share link has expired or been revoked.', 410);
    }
    if (msg === 'INVALID') {
      return error(res, 'Invalid share link.', 404);
    }
    return error(res, msg, 400);
  }
};
