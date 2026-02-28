import User from '../models/User.js';
import Appointment from '../models/Appointment.js';
import bcrypt from 'bcryptjs';

// 1. Register New Patient (With Password Hashing)
export const registerPatient = async (req, res) => {
  try {
    const { name, email, phone, cnic, password } = req.body;

    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Patient already registered!' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password || 'patient123', salt);

    const patient = await User.create({ 
      name, 
      email, 
      phone, 
      cnic, 
      role: 'patient', 
      password: hashedPassword 
    });

    res.status(201).json({ message: 'Patient registered successfully!', patient });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 2. Book Appointment (Fixed field names for Model Compatibility)
export const bookAppointment = async (req, res) => {
  try {
    const { patientEmail, doctorId, date, time, reason } = req.body;
    
    // 1. Patient Find karein
    const patient = await User.findOne({ email: patientEmail, role: 'patient' });
    if (!patient) return res.status(404).json({ message: 'Patient not found! Pehle register karein.' });

    // 2. Appointment Create (Model schema ke mutabiq)
    const appointment = await Appointment.create({
      patient: patient._id,       // Model expects 'patient'
      doctor: doctorId,           // Model expects 'doctor'
      date: date,                 // Model expects 'date'
      time: time,                 // Model expects 'time'
      reason: reason || 'Routine Checkup', // Model validation requirement
      createdBy: req.user._id,    // Receptionist ID (required by your model)
      status: 'scheduled'         // Added to enum in model
    });
    
    res.status(201).json(appointment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 3. Get All Appointments (Populate fixed to match new field names)
export const getAllAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate('patient', 'name email phone') // 'patientId' ki jagah 'patient'
      .populate('doctor', 'name specialty')    // 'doctorId' ki jagah 'doctor'
      .sort({ date: -1 });
      
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};