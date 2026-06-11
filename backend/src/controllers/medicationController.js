import * as medicationService from '../services/medicationService.js';
import { success, error } from '../utils/responseHelper.js';

export const getMedications = async (req, res) => {
  try {
    const isActive = req.query.isActive !== undefined
      ? req.query.isActive === 'true'
      : undefined;

    const medications = await medicationService.getMedications({
      memberId: req.params.memberId,
      ownerId: req.user.id,
      isActive,
    });
    return success(res, { medications });
  } catch (err) {
    return error(res, err.message);
  }
};

export const getMedication = async (req, res) => {
  try {
    const medication = await medicationService.getMedicationById(req.params.id, req.user.id);
    return success(res, { medication });
  } catch (err) {
    return error(res, err.message, 404);
  }
};

export const createMedication = async (req, res) => {
  try {
    const medication = await medicationService.createMedication({
      memberId: req.params.memberId,
      ownerId: req.user.id,
      body: req.body,
    }, req.ip);
    return success(res, { medication }, 'Medication added successfully.', 201);
  } catch (err) {
    return error(res, err.message, 400);
  }
};

export const updateMedication = async (req, res) => {
  try {
    const medication = await medicationService.updateMedication(req.params.id, req.user.id, req.body);
    return success(res, { medication }, 'Medication updated successfully.');
  } catch (err) {
    return error(res, err.message, 400);
  }
};

export const deactivateMedication = async (req, res) => {
  try {
    await medicationService.deactivateMedication(req.params.id, req.user.id);
    return success(res, null, 'Medication marked as inactive.');
  } catch (err) {
    return error(res, err.message, 404);
  }
};
