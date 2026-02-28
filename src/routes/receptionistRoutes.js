import express from 'express';
const router = express.Router();
import { 
  registerPatient, 
  bookAppointment, 
  getAllAppointments 
} from '../controllers/receptionistController.js';
import { protect } from '../middleware/authMiddleware.js';

// Receptionist and Admin can access these
router.post('/register-patient', protect, registerPatient);
router.post('/book-appointment', protect, bookAppointment);
router.get('/appointments', protect, getAllAppointments);

export default router;