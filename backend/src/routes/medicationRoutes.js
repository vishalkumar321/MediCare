import { Router } from 'express';
import {
  getMedications, getMedication, createMedication, updateMedication, deactivateMedication,
} from '../controllers/medicationController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { medicationValidator } from '../middleware/validationMiddleware.js';

const router = Router({ mergeParams: true });

router.use(authenticate);

router.get('/', getMedications);
router.post('/', medicationValidator, createMedication);
router.get('/:id', getMedication);
router.put('/:id', medicationValidator, updateMedication);
router.delete('/:id', deactivateMedication);

export default router;
