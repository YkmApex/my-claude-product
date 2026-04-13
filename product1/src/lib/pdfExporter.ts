import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import type { Annotation } from '@/app/page';

export async function exportPDFWithAnnotations(
  pdfArrayBuffer: ArrayBuffer,
  annotations: Annotation[],
  filename: string = 'edited.pdf'
): Promise<void> {
  // Load the PDF document
  const pdfDoc = await PDFDocument.load(pdfArrayBuffer);
  const pages = pdfDoc.getPages();

  // Get a font for text annotations
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

  // Group annotations by page
  const annotationsByPage = new Map<number, Annotation[]>();
  annotations.forEach((ann) => {
    const existing = annotationsByPage.get(ann.pageNumber) || [];
    existing.push(ann);
    annotationsByPage.set(ann.pageNumber, existing);
  });

  // Process each page with annotations
  annotationsByPage.forEach((pageAnnotations, pageIndex) => {
    // PDF pages are 1-indexed
    const page = pages[pageIndex - 1];
    if (!page) return;

    const { width: pageWidth, height: pageHeight } = page.getSize();

    pageAnnotations.forEach((ann) => {
      if (ann.type === 'draw' && ann.points && ann.points.length > 1) {
        // Convert hex color to RGB (0-1 range)
        const color = hexToRgb(ann.color || '#0071e3');
        const strokeWidth = ann.strokeWidth || 3;

        // Draw each line segment
        for (let i = 0; i < ann.points.length - 1; i++) {
          const p1 = ann.points[i];
          const p2 = ann.points[i + 1];

          // Scale points to PDF page size
          // We use a reference of 800x1100 which approximates US Letter
          const x1 = (p1.x / 800) * pageWidth;
          const y1 = pageHeight - (p1.y / 1100) * pageHeight;
          const x2 = (p2.x / 800) * pageWidth;
          const y2 = pageHeight - (p2.y / 1100) * pageHeight;

          page.drawLine({
            start: { x: x1, y: y1 },
            end: { x: x2, y: y2 },
            thickness: strokeWidth,
            color: rgb(color.r, color.g, color.b),
            lineCap: 1, // Round
          });
        }
      } else if (ann.type === 'text' && ann.content) {
        // Position text annotation
        // Scale from reference 800x1100 to actual page size
        const x = (ann.x / 800) * pageWidth;
        // Flip Y coordinate for PDF (top-left origin vs bottom-left)
        const y = pageHeight - (ann.y / 1100) * pageHeight;

        // Draw text background
        const fontSize = 12;
        const textWidth = font.widthOfTextAtSize(ann.content, fontSize);
        const padding = 4;

        page.drawRectangle({
          x: x - padding,
          y: y - padding - fontSize,
          width: textWidth + padding * 2,
          height: fontSize + padding * 2,
          color: rgb(1, 1, 1),
          opacity: 0.95,
          borderColor: rgb(0.9, 0.9, 0.9),
          borderWidth: 0.5,
        });

        // Draw text
        page.drawText(ann.content, {
          x: x,
          y: y - fontSize,
          size: fontSize,
          font: font,
          color: rgb(0.11, 0.11, 0.11),
        });
      }
    });
  });

  // Serialize the PDF
  const modifiedPdfBytes = await pdfDoc.save();

  // Create blob and download
  const pdfBlob = new Blob([new Uint8Array(modifiedPdfBytes)], { type: 'application/pdf' });
  const url = URL.createObjectURL(pdfBlob);

  // Create a temporary link and trigger download
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Clean up
  URL.revokeObjectURL(url);
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  // Handle # prefix
  const cleanHex = hex.replace('#', '');

  // Parse RGB values (0-1 range for pdf-lib)
  const r = parseInt(cleanHex.substring(0, 2), 16) / 255;
  const g = parseInt(cleanHex.substring(2, 4), 16) / 255;
  const b = parseInt(cleanHex.substring(4, 6), 16) / 255;

  return { r, g, b };
}

export async function loadPDFFromFile(file: File): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}
