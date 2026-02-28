// import model from '../config/gemini.js';
import { model } from '../config/gemini.js';
import DiagnosisLog from '../models/DiagnosisLog.js';
import Patient from '../models/Patient.js';

// @desc    Analyze symptoms using Gemini AI
// @route   POST /api/ai/diagnose
// @access  Private/Doctor
export const analyzeSymptoms = async (req, res) => {
  try {
    const { patientId, symptoms, medicalHistory } = req.body;

    // 1. Patient ki details fetch karein (Age aur Gender AI ke liye zaroori hain)
    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    // 2. Prompt tayyar karein (Professional Medical Context)
    const prompt = `
      Act as a senior medical diagnostic assistant. 
      Patient Details:
      - Age: ${patient.age}
      - Gender: ${patient.gender}
      - Current Symptoms: ${symptoms.join(', ')}
      - Medical History: ${medicalHistory?.join(', ') || 'None'}

      Provide a structured JSON response with:
      1. possibleConditions: Array of {name, probability, description}
      2. riskLevel: 'low', 'moderate', 'high', or 'critical'
      3. suggestedTests: Array of recommended lab tests
      4. recommendations: Array of immediate advice or precautions
      
      Note: Return ONLY the JSON object.
    `;

    // 3. Gemini se response lein
    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    
    // JSON clean-up (kabhi AI markdown headers laga deta hai)
    const cleanJson = responseText.replace(/```json|```/g, '').trim();
    const aiData = JSON.parse(cleanJson);

    // 4. Database mein log save karein (Audit Trail)
    const log = await DiagnosisLog.create({
      patient: patientId,
      doctor: req.user._id,
      symptoms,
      patientAge: patient.age,
      patientGender: patient.gender,
      medicalHistory,
      aiResponse: aiData,
      wasAiUsed: true
    });

    res.status(200).json({
      success: true,
      data: log
    });

  } catch (error) {
    console.error('AI Analysis Error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'AI diagnosis failed. Please try again.',
      error: error.message 
    });
  }
};