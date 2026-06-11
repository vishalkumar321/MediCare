import { Router } from 'express';
import {
  getRecords, getRecord, createRecord, updateRecord, deleteRecord, globalSearch,
} from '../controllers/recordController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { uploadSingle } from '../middleware/uploadMiddleware.js';
import { recordValidator } from '../middleware/validationMiddleware.js';

const router = Router({ mergeParams: true });

router.use(authenticate);

router.get('/search', globalSearch);
router.get('/', getRecords);
router.post('/', uploadSingle('file'), recordValidator, createRecord);
router.get('/:recordId', getRecord);
router.put('/:recordId', recordValidator, updateRecord);
router.delete('/:recordId', deleteRecord);

export default router;
