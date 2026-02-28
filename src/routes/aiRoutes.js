import express from 'express';
import { analyzeSymptoms } from '../controllers/aiController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
// import { authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.use(authorize('doctor'));

router.post('/diagnose', analyzeSymptoms);

export default router;