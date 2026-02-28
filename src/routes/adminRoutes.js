import express from 'express';
const router = express.Router();
import { 
  createStaff, 
  getAllStaff, 
  getPatientAssignments, 
  deleteStaff 
} from '../controllers/adminController.js';
import { protect } from '../middleware/authMiddleware.js';

// --- MIDDLEWARES ---

// Sirf Admin ke liye (Add/Delete/Assignments)
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Sirf Admin ko ijazat hai!' });
  }
};

// Admin aur Receptionist dono ke liye (Viewing Staff/Doctors)
const staffViewOnly = (req, res, next) => {
  if (req.user && (req.user.role === 'admin' || req.user.role === 'receptionist')) {
    next();
  } else {
    res.status(403).json({ message: 'Sirf Admin aur Receptionist list dekh sakte hain!' });
  }
};

// --- ROUTES ---

// 1. Staff Management (Mix Access)
router.get('/staff', protect, staffViewOnly, getAllStaff); // Receptionist can now see this!
router.post('/add-staff', protect, adminOnly, createStaff);
router.delete('/staff/:id', protect, adminOnly, deleteStaff);

// 2. Assignments (Admin Only)
router.get('/assignments', protect, adminOnly, getPatientAssignments);

export default router;