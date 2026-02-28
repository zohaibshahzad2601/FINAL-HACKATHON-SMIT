import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const patientSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true, select: false },
  phone: { type: String, required: true },
  role: { type: String, default: 'patient' },
  // Inhein optional karein taake registration na ruke
  age: { type: Number }, 
  gender: { type: String, enum: ['Male', 'Female', 'Other'] },
  contact: { type: String }, // Agar phone hai toh contact ko optional rakhein
  address: { type: String },
  medicalHistory: [{
    condition: String,
    date: Date,
    notes: String
  }]
}, { timestamps: true });

// Password hashing
patientSchema.pre('save', async function (next) {
  if (!this.isModified('password')) next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

patientSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const Patient = mongoose.model('Patient', patientSchema);
export default Patient;