import mongoose from 'mongoose';

const medicineSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  dosage: {
    type: String,
    required: true
  },
  frequency: {
    type: String,
    required: true
  },
  duration: {
    type: String,
    required: true
  },
  instructions: {
    type: String
  }
});

const prescriptionSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: true
  },
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  appointment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Appointment'
  },
  diagnosis: {
    type: String,
    required: [true, 'Please add diagnosis']
  },
  symptoms: [{
    type: String
  }],
  medicines: [medicineSchema],
  labTests: [{
    type: String
  }],
  instructions: {
    type: String
  },
  followUpDate: {
    type: Date
  },
  aiExplanation: {
    type: String
    // AI-generated patient-friendly explanation
  },
  pdfUrl: {
    type: String
  }
}, {
  timestamps: true
});

// Index for faster queries
prescriptionSchema.index({ patient: 1, createdAt: -1 });
prescriptionSchema.index({ doctor: 1, createdAt: -1 });

const Prescription = mongoose.model('Prescription', prescriptionSchema);

export default Prescription;