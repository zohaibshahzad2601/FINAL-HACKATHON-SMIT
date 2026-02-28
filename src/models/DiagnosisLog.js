import mongoose from 'mongoose';

const diagnosisLogSchema = new mongoose.Schema({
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
  symptoms: [{
    type: String,
    required: true
  }],
  patientAge: {
    type: Number,
    required: true
  },
  patientGender: {
    type: String,
    required: true
  },
  medicalHistory: [{
    type: String
  }],
  aiResponse: {
    possibleConditions: [{
      name: String,
      probability: String,
      description: String
    }],
    riskLevel: {
      type: String,
      enum: ['low', 'moderate', 'high', 'critical']
    },
    suggestedTests: [{
      type: String
    }],
    recommendations: [{
      type: String
    }]
  },
  wasAiUsed: {
    type: Boolean,
    default: false
  },
  finalDiagnosis: {
    type: String
  }
}, {
  timestamps: true
});

// Index for analytics
diagnosisLogSchema.index({ doctor: 1, createdAt: -1 });
diagnosisLogSchema.index({ 'aiResponse.riskLevel': 1 });

const DiagnosisLog = mongoose.model('DiagnosisLog', diagnosisLogSchema);

export default DiagnosisLog;