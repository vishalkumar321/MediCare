import { Router } from 'express';
import { getFamilyMembers, createFamilyMember, updateFamilyMember, deleteFamilyMember } from '../controllers/familyController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { familyValidator } from '../middleware/validationMiddleware.js';

const router = Router();

router.use(authenticate);

router.get('/', getFamilyMembers);
router.post('/', familyValidator, createFamilyMember);
router.put('/:id', familyValidator, updateFamilyMember);
router.delete('/:id', deleteFamilyMember);

export default router;
