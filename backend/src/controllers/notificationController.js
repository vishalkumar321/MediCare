import * as reminderService from '../services/reminderService.js';
import { success, error } from '../utils/responseHelper.js';

export const getNotifications = async (req, res) => {
  try {
    const notifications = await reminderService.getUnreadNotifications(req.user.id);
    return success(res, { notifications, count: notifications.length });
  } catch (err) {
    return error(res, err.message);
  }
};

export const markRead = async (req, res) => {
  try {
    await reminderService.markNotificationRead(req.params.id, req.user.id);
    return success(res, null, 'Notification marked as read.');
  } catch (err) {
    return error(res, err.message, 404);
  }
};

export const markAllRead = async (req, res) => {
  try {
    await reminderService.markAllNotificationsRead(req.user.id);
    return success(res, null, 'All notifications marked as read.');
  } catch (err) {
    return error(res, err.message);
  }
};
