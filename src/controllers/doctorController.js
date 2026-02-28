import Appointment from '../models/Appointment.js';
import Prescription from '../models/Prescription.js';
import Patient from '../models/Patient.js';
import DiagnosisLog from '../models/DiagnosisLog.js';
import { generatePrescriptionPDF } from '../utils/pdfGenerator.js';

// @desc    Get doctor's dashboard stats
export const getDoctorDashboard = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayAppointments = await Appointment.find({
      doctor: req.user._id,
      date: { $gte: today },
      status: { $ne: 'cancelled' }
    }).populate('patient', 'name age gender');

    const totalPatientsHandled = await Prescription.countDocuments({ doctor: req.user._id });

    res.json({
      todayCount: todayAppointments.length,
      appointments: todayAppointments,
      totalPatientsHandled
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new prescription & auto-generate logic
export const createPrescription = async (req, res) => {
  try {
    const { 
      patientId, appointmentId, diagnosis, symptoms, 
      medicines, labTests, instructions, followUpDate 
    } = req.body;

    const prescription = await Prescription.create({
      patient: patientId,
      doctor: req.user._id,
      appointment: appointmentId,
      diagnosis,
      symptoms,
      medicines,
      labTests,
      instructions,
      followUpDate
    });

    if (appointmentId) {
      await Appointment.findByIdAndUpdate(appointmentId, { status: 'completed' });
    }

    res.status(201).json({ success: true, data: prescription });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Download Prescription PDF
// @route   GET /api/doctor/prescriptions/:id/download
export const downloadPrescription = async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate('doctor', 'name specialization')
      .populate('patient', 'name age gender');

    if (!prescription) return res.status(404).json({ message: 'Prescription not found' });

    const pdfBuffer = await generatePrescriptionPDF({
      doctorName: prescription.doctor.name,
      patientName: prescription.patient.name,
      specialization: prescription.doctor.specialization,
      age: prescription.patient.age,
      gender: prescription.patient.gender,
      symptoms: prescription.symptoms,
      diagnosis: prescription.diagnosis,
      medicines: prescription.medicines,
      aiExplanation: prescription.aiExplanation,
      date: prescription.createdAt
    });

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename=prescription-${prescription._id}.pdf`,
    });

    res.send(pdfBuffer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getPatientHistory = async (req, res) => {
  try {
    const { id } = req.params;
    const prescriptions = await Prescription.find({ patient: id })
      .sort({ createdAt: -1 })
      .populate('doctor', 'name specialization');

    const diagnosisLogs = await DiagnosisLog.find({ patient: id }).sort({ createdAt: -1 });

    res.json({ prescriptions, diagnosisLogs });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};