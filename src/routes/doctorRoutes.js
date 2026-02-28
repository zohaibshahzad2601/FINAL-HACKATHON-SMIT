import express from 'express';
const router = express.Router();
import { 
  getDoctorDashboard, 
  getPatientHistory, 
  createPrescription 
} from '../controllers/doctorController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
// import { authorize } from '../middleware/authMiddleware.js';

// Security layers
router.use(protect);
router.use(authorize('doctor'));

// Routes
router.get('/dashboard', getDoctorDashboard);
router.get('/patient-history/:id', getPatientHistory);
router.post('/prescriptions', createPrescription);

export default router;