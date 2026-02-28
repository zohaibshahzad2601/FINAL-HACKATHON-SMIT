import Patient from '../models/Patient.js';
import Appointment from '../models/Appointment.js';
import Prescription from '../models/Prescription.js';
import { model } from '../config/gemini.js';
// import model from '../config/gemini.js';

// @desc    Get patient profile and medical summary
// @route   GET /api/patient/profile
export const getPatientProfile = async (req, res) => {
  try {
    const patient = await Patient.findById(req.user._id).select('-password');
    if (!patient) return res.status(404).json({ message: 'Patient not found' });

    res.json(patient);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all appointments for the logged-in patient
// @route   GET /api/patient/appointments
export const getMyAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({ patient: req.user._id })
      .populate('doctor', 'name specialization')
      .sort({ date: -1 });

    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get prescriptions with AI-generated easy explanation
// @route   GET /api/patient/prescriptions
export const getMyPrescriptions = async (req, res) => {
  try {
    const prescriptions = await Prescription.find({ patient: req.user._id })
      .populate('doctor', 'name specialization')
      .sort({ createdAt: -1 });

    res.json(prescriptions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    AI-generated simple explanation for a specific prescription
// @route   GET /api/patient/prescriptions/:id/explain
export const getPrescriptionAIExplanation = async (req, res) => {
  try {
    const prescription = await Prescription.findOne({
      _id: req.params.id,
      patient: req.user._id
    });

    if (!prescription) {
      return res.status(404).json({ message: 'Prescription not found' });
    }

    // Agar explanation pehle se maujood hai to dubara AI call karne ki zaroorat nahi
    if (prescription.aiExplanation) {
      return res.json({ explanation: prescription.aiExplanation });
    }

    // AI Prompt for simple explanation
    const prompt = `
      Explain this medical prescription in very simple, patient-friendly terms.
      Diagnosis: ${prescription.diagnosis}
      Medicines: ${JSON.stringify(prescription.medicines)}
      Instructions: ${prescription.instructions}
      
      Focus on: What is the issue? How to take medicine? Any precautions? 
      Keep it brief and encouraging.
    `;

    const result = await model.generateContent(prompt);
    const explanation = result.response.text();

    // Save explanation for future use
    prescription.aiExplanation = explanation;
    await prescription.save();

    res.json({ explanation });
  } catch (error) {
    res.status(500).json({ message: 'AI explanation failed', error: error.message });
  }
};