import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface PDFGenerationOptions {
  orientation?: 'portrait' | 'landscape';
  format?: 'a4' | 'letter' | 'legal';
  margin?: number;
  scale?: number;
}

export async function generatePDFFromHTML(
  htmlElement: HTMLElement,
  options: PDFGenerationOptions = {}
): Promise<Blob> {
  const {
    orientation = 'portrait',
    format = 'a4',
    margin = 10,
    scale = 2,
  } = options;

  // Create a canvas from the HTML element
  const canvas = await html2canvas(htmlElement, {
    scale,
    useCORS: true,
    logging: false,
    backgroundColor: '#ffffff',
  });

  const imgData = canvas.toDataURL('image/png');
  
  // Calculate dimensions
  const imgWidth = orientation === 'portrait' ? 210 : 297;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;

  // Create PDF
  const pdf = new jsPDF({
    orientation,
    format,
    unit: 'mm',
  });

  const pageHeight = orientation === 'portrait' ? 297 : 210;
  let heightLeft = imgHeight;
  let position = margin;

  // Add first page
  pdf.addImage(imgData, 'PNG', margin, position, imgWidth - 2 * margin, imgHeight);
  heightLeft -= pageHeight - 2 * margin;

  // Add additional pages if content is longer than one page
  while (heightLeft > 0) {
    position = heightLeft - imgHeight + margin;
    pdf.addPage();
    pdf.addImage(
      imgData,
      'PNG',
      margin,
      position - margin,
      imgWidth - 2 * margin,
      imgHeight
    );
    heightLeft -= pageHeight - 2 * margin;
  }

  // Return as Blob
  const pdfBlob = pdf.output('blob');
  return pdfBlob;
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function downloadPDFFromElement(
  htmlElement: HTMLElement,
  filename: string = 'document.pdf',
  options?: PDFGenerationOptions
): Promise<void> {
  try {
    const blob = await generatePDFFromHTML(htmlElement, options);
    downloadBlob(blob, filename);
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw error;
  }
}