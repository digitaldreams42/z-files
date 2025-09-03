// PDF watermarking service
import { readFile, writeFile } from "fs/promises";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

// Add watermark to PDF
export async function addWatermarkToPDF(
  pdfBuffer: Buffer,
  watermarkText: string,
  options: {
    fontSize?: number;
    opacity?: number;
    color?: [number, number, number];
  } = {}
) {
  try {
    // Default options
    const {
      fontSize = 30,
      opacity = 0.5,
      color = [0, 0, 0], // Black
    } = options;

    // Load the PDF document
    const pdfDoc = await PDFDocument.load(pdfBuffer);

    // Get the number of pages
    const pages = pdfDoc.getPages();

    // Embed the font
    const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    // Add watermark to each page
    for (const page of pages) {
      const { width, height } = page.getSize();

      // Calculate position (center of page)
      const x = width / 2;
      const y = height / 2;

      // Add watermark text
      page.drawText(watermarkText, {
        x: x - (watermarkText.length * fontSize * 0.6) / 2, // Approximate centering
        y: y,
        size: fontSize,
        font: font,
        color: rgb(color[0], color[1], color[2]),
        opacity: opacity,
        rotate: pdfLib.degrees(-45), // Diagonal watermark
      });
    }

    // Serialize the PDFDocument to bytes (a Uint8Array)
    const watermarkedPdfBytes = await pdfDoc.save();

    // Convert Uint8Array to Buffer
    const watermarkedPdfBuffer = Buffer.from(watermarkedPdfBytes);

    return { success: true, pdfBuffer: watermarkedPdfBuffer };
  } catch (error) {
    console.error("Error adding watermark to PDF:", error);
    return { success: false, error: error.message };
  }
}

// Add user-specific watermark
export async function addUserWatermarkToPDF(
  pdfBuffer: Buffer,
  userId: string,
  userEmail: string,
  orderId: string
) {
  try {
    // Create watermark text with user information
    const watermarkText = `Licensed to: ${userEmail} (${userId}) | Order: ${orderId} | DO NOT DISTRIBUTE`;

    // Add watermark with specific styling for user info
    const result = await addWatermarkToPDF(pdfBuffer, watermarkText, {
      fontSize: 12,
      opacity: 0.7,
      color: [0.2, 0.2, 0.2], // Dark gray
    });

    return result;
  } catch (error) {
    console.error("Error adding user watermark to PDF:", error);
    return { success: false, error: error.message };
  }
}
