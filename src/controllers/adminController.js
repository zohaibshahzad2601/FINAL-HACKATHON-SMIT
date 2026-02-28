import User from '../models/User.js';
// import Appointment from '../models/Appointment.js';
import Appointment from '../models/Appointment.js'; // Ab ye sahi chale ga

// @desc    Add new staff to DB
export const createStaff = async (req, res) => {
  try {
    const { name, email, password, role, phone, specialty } = req.body;
    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: 'User already exists' });

    const staff = await User.create({ name, email, password, role, phone, specialty });
    res.status(201).json(staff);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all staff (Doctors & Receptionists)
export const getAllStaff = async (req, res) => {
  try {
    const staff = await User.find({ role: { $in: ['doctor', 'receptionist'] } }).select('-password');
    res.json(staff);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all patient-doctor assignments
export const getPatientAssignments = async (req, res) => {
  try {
    // Populate se hum IDs ki jagah poora data uthate hain
    const assignments = await Appointment.find()
      .populate('patientId', 'name email')
      .populate('doctorId', 'name specialty')
      .select('status appointmentDate');

    res.json(assignments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete staff member
export const deleteStaff = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'Staff deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};