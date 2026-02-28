import PDFDocument from 'pdfkit';

/**
 * @desc    Generate Prescription PDF
 * @param   {Object} data - Prescription, Patient, and Doctor details
 * @returns {Promise<Buffer>}
 */
export const generatePrescriptionPDF = (data) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 50 });
    let buffers = [];

    doc.on('data', buffers.push.bind(buffers));
    doc.on('end', () => {
      const pdfData = Buffer.concat(buffers);
      resolve(pdfData);
    });
    doc.on('error', (err) => reject(err));

    // --- PDF Header ---
    doc
      .fillColor('#444444')
      .fontSize(20)
      .text('SMART CLINIC MANAGEMENT', { align: 'center' })
      .fontSize(10)
      .text('AI-Powered Healthcare Solutions', { align: 'center' })
      .moveDown();

    doc.moveTo(50, 100).lineTo(550, 100).stroke(); // Horizontal Line

    // --- Doctor & Patient Info ---
    doc
      .moveDown()
      .fontSize(12)
      .fillColor('#000000')
      .text(`Doctor: Dr. ${data.doctorName}`, { continued: true })
      .text(`Patient: ${data.patientName}`, { align: 'right' });
    
    doc
      .text(`Specialization: ${data.specialization}`, { continued: true })
      .text(`Age/Gender: ${data.age} / ${data.gender}`, { align: 'right' });

    doc.text(`Date: ${new Date(data.date).toLocaleDateString()}`);
    
    doc.moveDown();
    doc.moveTo(50, 170).lineTo(550, 170).stroke();

    // --- Clinical Details ---
    doc
      .moveDown()
      .fontSize(14)
      .fillColor('#007bff')
      .text('Diagnosis & Symptoms', { underline: true })
      .moveDown(0.5);
    
    doc
      .fontSize(12)
      .fillColor('#000000')
      .text(`Symptoms: ${data.symptoms.join(', ')}`)
      .text(`Diagnosis: ${data.diagnosis}`)
      .moveDown();

    // --- Medicines Table Style ---
    doc
      .fontSize(14)
      .fillColor('#007bff')
      .text('Prescribed Medicines', { underline: true })
      .moveDown(0.5);

    data.medicines.forEach((med, index) => {
      doc
        .fontSize(11)
        .fillColor('#000000')
        .text(`${index + 1}. ${med.name} - ${med.dosage} (${med.frequency})`)
        .text(`   Duration: ${med.duration}`, { indent: 15 });
    });

    // --- AI Suggestions (If any) ---
    if (data.aiExplanation) {
      doc
        .moveDown()
        .fontSize(14)
        .fillColor('#28a745')
        .text('AI Simple Explanation', { underline: true })
        .moveDown(0.5)
        .fontSize(10)
        .fillColor('#444444')
        .text(data.aiExplanation, { oblique: true });
    }

    // --- Footer ---
    const bottom = doc.page.height - 100;
    doc
      .fontSize(10)
      .fillColor('#999999')
      .text('This is an electronically generated prescription.', 50, bottom, { align: 'center' })
      .text('Powered by Gemini AI', { align: 'center' });

    doc.end();
  });
};