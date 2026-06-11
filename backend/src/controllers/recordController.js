import * as recordService from '../services/recordService.js';
import { success, error } from '../utils/responseHelper.js';

export const getRecords = async (req, res) => {
  try {
    const { recordType, startDate, endDate, search, sortBy, sortOrder } = req.query;
    const records = await recordService.getRecords({
      memberId: req.params.memberId,
      ownerId: req.user.id,
      recordType, startDate, endDate, search, sortBy, sortOrder,
    });
    return success(res, { records });
  } catch (err) {
    return error(res, err.message);
  }
};

export const getRecord = async (req, res) => {
  try {
    const record = await recordService.getRecordById(req.params.recordId, req.user.id);
    return success(res, { record });
  } catch (err) {
    return error(res, err.message, 404);
  }
};

export const createRecord = async (req, res) => {
  try {
    const record = await recordService.createRecord({
      memberId: req.params.memberId,
      ownerId: req.user.id,
      body: req.body,
      file: req.file,
    }, req.ip);
    return success(res, { record }, 'Health record uploaded successfully.', 201);
  } catch (err) {
    return error(res, err.message, 400);
  }
};

export const updateRecord = async (req, res) => {
  try {
    const record = await recordService.updateRecord(req.params.recordId, req.user.id, req.body);
    return success(res, { record }, 'Record updated successfully.');
  } catch (err) {
    return error(res, err.message, 400);
  }
};

export const deleteRecord = async (req, res) => {
  try {
    await recordService.softDeleteRecord(req.params.recordId, req.user.id, req.ip);
    return success(res, null, 'Record deleted successfully.');
  } catch (err) {
    return error(res, err.message, 404);
  }
};

export const globalSearch = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return error(res, 'Search query is required.', 400);
    const records = await recordService.globalSearch(req.user.id, q);
    return success(res, { records });
  } catch (err) {
    return error(res, err.message);
  }
};
