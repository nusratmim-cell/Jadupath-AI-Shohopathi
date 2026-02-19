/**
 * @file pdfGenerator.ts
 * @description PDF generation utility for report cards using jsPDF
 */

import jsPDF from 'jspdf';
import 'jspdf-autotable';

// Extend jsPDF type to include autoTable
declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}

export interface SubjectMark {
  subjectName: string;
  quizMarks: number;
  writtenMarks: number;
  totalMarks: number;
  grade: string;
}

export interface ReportCardData {
  studentName: string;
  studentRoll: string;
  classId: string;
  term: number;
  year: number;
  subjects: SubjectMark[];
  totalMarks: number;
  overallGrade: string;
  attendance: {
    totalDays: number;
    presentDays: number;
    percentage: number;
  };
  schoolName?: string;
  teacherName?: string;
}

/**
 * Generate and download a PDF report card
 */
export function generateReportCardPDF(data: ReportCardData): void {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Colors
  const primaryColor = [207, 39, 141] as const; // #cf278d
  const darkBlue = [45, 58, 124] as const; // #2d3a7c

  // Header background
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(0, 0, pageWidth, 45, 'F');

  // Header text
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.text(data.schoolName || 'Shikho Academy', pageWidth / 2, 18, { align: 'center' });
  doc.setFontSize(14);
  doc.text('Progress Report Card', pageWidth / 2, 28, { align: 'center' });
  doc.setFontSize(10);
  doc.text(`Term ${data.term} - ${data.year}`, pageWidth / 2, 38, { align: 'center' });

  // Student info section
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(12);

  const infoY = 55;
  doc.setFillColor(245, 245, 250);
  doc.rect(15, infoY - 5, pageWidth - 30, 25, 'F');

  doc.setFont('helvetica', 'bold');
  doc.text('Student Name:', 20, infoY + 5);
  doc.text('Roll Number:', 20, infoY + 15);
  doc.text('Class:', pageWidth / 2 + 10, infoY + 5);

  doc.setFont('helvetica', 'normal');
  doc.text(data.studentName, 55, infoY + 5);
  doc.text(data.studentRoll, 55, infoY + 15);
  doc.text(data.classId, pageWidth / 2 + 35, infoY + 5);

  // Marks table
  const tableData = data.subjects.map(s => [
    s.subjectName,
    s.quizMarks.toString(),
    s.writtenMarks.toString(),
    s.totalMarks.toString(),
    s.grade
  ]);

  doc.autoTable({
    startY: 90,
    head: [['Subject', 'Quiz (20)', 'Written (80)', 'Total', 'Grade']],
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: [darkBlue[0], darkBlue[1], darkBlue[2]],
      textColor: 255,
      fontSize: 11,
      fontStyle: 'bold',
      halign: 'center',
    },
    bodyStyles: {
      fontSize: 10,
      halign: 'center',
    },
    alternateRowStyles: {
      fillColor: [250, 250, 255],
    },
    columnStyles: {
      0: { halign: 'left', cellWidth: 50 },
      1: { cellWidth: 30 },
      2: { cellWidth: 30 },
      3: { cellWidth: 25 },
      4: { cellWidth: 25 },
    },
    margin: { left: 15, right: 15 },
  });

  // Get final Y position after table
  const finalY = (doc as any).lastAutoTable.finalY || 150;

  // Overall results section
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(15, finalY + 10, pageWidth - 30, 30, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Overall Result', 20, finalY + 22);

  doc.setFontSize(12);
  doc.text(`Total Marks: ${data.totalMarks}`, pageWidth / 2, finalY + 22);
  doc.text(`Grade: ${data.overallGrade}`, pageWidth - 40, finalY + 22);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Attendance: ${data.attendance.presentDays}/${data.attendance.totalDays} days (${data.attendance.percentage}%)`, 20, finalY + 34);

  // Footer
  doc.setTextColor(100, 100, 100);
  doc.setFontSize(8);
  doc.text(`Generated on ${new Date().toLocaleDateString('en-GB')}`, 15, 285);
  doc.text('Powered by Shikho Academy', pageWidth - 50, 285);

  // Signature line
  doc.setDrawColor(150, 150, 150);
  doc.line(pageWidth - 70, finalY + 60, pageWidth - 20, finalY + 60);
  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  doc.text('Class Teacher', pageWidth - 55, finalY + 68);

  // Save the PDF
  const fileName = `report-card-${data.studentName.replace(/\s+/g, '-')}-term${data.term}-${data.year}.pdf`;
  doc.save(fileName);
}

/**
 * Generate a simple marks sheet PDF
 */
export function generateMarksSheetPDF(
  className: string,
  subjectName: string,
  students: Array<{ name: string; roll: string; marks: number; grade: string }>
): void {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header
  doc.setFillColor(45, 58, 124);
  doc.rect(0, 0, pageWidth, 30, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.text(`${className} - ${subjectName}`, pageWidth / 2, 15, { align: 'center' });
  doc.setFontSize(10);
  doc.text('Marks Sheet', pageWidth / 2, 23, { align: 'center' });

  // Table
  const tableData = students.map((s, i) => [
    (i + 1).toString(),
    s.roll,
    s.name,
    s.marks.toString(),
    s.grade
  ]);

  doc.autoTable({
    startY: 40,
    head: [['#', 'Roll', 'Name', 'Marks', 'Grade']],
    body: tableData,
    theme: 'striped',
    headStyles: {
      fillColor: [207, 39, 141],
      textColor: 255,
      fontSize: 11,
    },
    bodyStyles: {
      fontSize: 10,
    },
    columnStyles: {
      0: { cellWidth: 15 },
      1: { cellWidth: 25 },
      2: { cellWidth: 70 },
      3: { cellWidth: 25, halign: 'center' },
      4: { cellWidth: 25, halign: 'center' },
    },
    margin: { left: 15, right: 15 },
  });

  // Save
  const fileName = `marks-sheet-${className}-${subjectName}-${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(fileName);
}
