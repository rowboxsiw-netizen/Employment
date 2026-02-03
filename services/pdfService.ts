
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Employee } from '../types';

export const pdfService = {
  generateEmployeeList(employees: Employee[]) {
    const doc = new jsPDF();
    const timestamp = new Date().toLocaleString();

    // Header
    doc.setFontSize(22);
    doc.setTextColor(30, 41, 59); // slate-800
    doc.text('Nexus EMS - Employee Report', 14, 22);
    
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139); // slate-500
    doc.text(`Generated on: ${timestamp}`, 14, 30);
    doc.text(`Total Employees: ${employees.length}`, 14, 35);

    // Table
    const tableData = employees.map(emp => [
      emp.fullName,
      emp.email,
      emp.department,
      emp.role,
      emp.status,
      emp.joinDate,
      `$${emp.salary.toLocaleString()}`
    ]);

    autoTable(doc, {
      startY: 45,
      head: [['Name', 'Email', 'Department', 'Role', 'Status', 'Join Date', 'Salary']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [79, 70, 229], textColor: [255, 255, 255] }, // indigo-600
      alternateRowStyles: { fillColor: [248, 250, 252] }, // slate-50
      margin: { top: 45 },
    });

    doc.save(`Nexus_EMS_Staff_Report_${Date.now()}.pdf`);
  },

  generateEnrollmentForm(format: 'pdf' | 'png' | 'jpg' = 'pdf') {
    if (format === 'pdf') {
      const doc = new jsPDF();
      this._drawForm(doc);
      doc.save('Employee_Enrollment_Form_Nexus.pdf');
    } else {
      this._generateImage(format);
    }
  },

  _drawForm(doc: jsPDF) {
    // Header
    doc.setFontSize(20);
    doc.text('Employee Enrollment Form', 105, 20, { align: 'center' });
    doc.setFontSize(10);
    doc.text('Nexus Systems Inc. - HR Department', 105, 28, { align: 'center' });
    
    // Instructions
    doc.setFontSize(10);
    doc.text('Please fill in the following information clearly in BLOCK LETTERS.', 20, 45);

    const drawField = (label: string, y: number) => {
      doc.setFontSize(11);
      doc.text(label, 20, y);
      doc.rect(20, y + 2, 170, 12);
    };

    drawField('Full Name:', 55);
    drawField('Email Address:', 75);
    drawField('Department:', 95);
    drawField('Job Role / Title:', 115);
    drawField('Annual Salary ($):', 135);
    drawField('Join Date (YYYY-MM-DD):', 155);

    doc.text('Signature:', 20, 190);
    doc.line(45, 190, 100, 190);
    doc.text('Date:', 120, 190);
    doc.line(135, 190, 190, 190);

    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text('FOR OFFICE USE ONLY: SCAN THIS DOCUMENT TO AUTO-FILL PORTAL FIELDS', 105, 280, { align: 'center' });
  },

  _generateImage(format: 'png' | 'jpg') {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // A4 scale (approx 150 DPI)
    canvas.width = 1240;
    canvas.height = 1754;

    // Background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Styling
    ctx.fillStyle = '#000000';
    ctx.textAlign = 'center';
    
    // Header
    ctx.font = 'bold 48px Inter, sans-serif';
    ctx.fillText('Employee Enrollment Form', canvas.width / 2, 120);
    ctx.font = '24px Inter, sans-serif';
    ctx.fillText('Nexus Systems Inc. - HR Department', canvas.width / 2, 170);

    // Instructions
    ctx.textAlign = 'left';
    ctx.font = '22px Inter, sans-serif';
    ctx.fillText('Please fill in the following information clearly in BLOCK LETTERS.', 120, 280);

    const drawField = (label: string, y: number) => {
      ctx.font = 'bold 24px Inter, sans-serif';
      ctx.fillText(label, 120, y);
      ctx.strokeStyle = '#cccccc';
      ctx.lineWidth = 2;
      ctx.strokeRect(120, y + 15, 1000, 70);
    };

    drawField('Full Name:', 350);
    drawField('Email Address:', 480);
    drawField('Department:', 610);
    drawField('Job Role / Title:', 740);
    drawField('Annual Salary ($):', 870);
    drawField('Join Date (YYYY-MM-DD):', 1000);

    ctx.font = 'bold 24px Inter, sans-serif';
    ctx.fillText('Signature:', 120, 1200);
    ctx.beginPath();
    ctx.moveTo(250, 1200);
    ctx.lineTo(600, 1200);
    ctx.stroke();

    ctx.fillText('Date:', 700, 1200);
    ctx.beginPath();
    ctx.moveTo(780, 1200);
    ctx.lineTo(1120, 1200);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.font = '18px Inter, sans-serif';
    ctx.fillStyle = '#999999';
    ctx.fillText('FOR OFFICE USE ONLY: SCAN THIS DOCUMENT TO AUTO-FILL PORTAL FIELDS', canvas.width / 2, 1650);

    // Download
    const link = document.createElement('a');
    link.download = `Employee_Enrollment_Form_Nexus.${format}`;
    link.href = canvas.toDataURL(format === 'png' ? 'image/png' : 'image/jpeg', 1.0);
    link.click();
  }
};
