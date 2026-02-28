import express from 'express';
const router = express.Router();
import { 
  getPatientProfile, 
  getMyAppointments, 
  getMyPrescriptions,
  getPrescriptionAIExplanation 
} from '../controllers/patientController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
// import { authorize } from '../middleware/authMiddleware.js';

// Access control: Sirf Patients ke liye
router.use(protect);
router.use(authorize('patient'));

router.get('/profile', getPatientProfile);
router.get('/appointments', getMyAppointments);
router.get('/prescriptions', getMyPrescriptions);
router.get('/prescriptions/:id/explain', getPrescriptionAIExplanation);

export default router;