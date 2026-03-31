import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export async function exportToPDF(
  element: HTMLElement,
  filename: string
): Promise<void> {
  // Temporarily make the element measurable by placing it in-viewport off-screen
  const originalStyle = element.getAttribute('style') || '';
  element.style.position = 'fixed';
  element.style.left = '-9999px';
  element.style.top = '0';
  element.style.width = '794px';
  element.style.zIndex = '-1';

  try {
    // Wait a tick for the browser to paint
    await new Promise((r) => requestAnimationFrame(r));
    await new Promise((r) => requestAnimationFrame(r));

    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      logging: false,
      width: 794,
      height: element.scrollHeight,
      windowWidth: 794,
      scrollX: 0,
      scrollY: 0,
    });

    element.setAttribute('style', originalStyle);

    const imgData = canvas.toDataURL('image/jpeg', 0.95);
    const pdfWidth = 210; // A4 width in mm
    const pdfHeight = 297; // A4 height in mm
    const imgHeight = (canvas.height * pdfWidth) / canvas.width;

    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

    let remainingHeight = imgHeight;
    let yOffset = 0;

    pdf.addImage(imgData, 'JPEG', 0, yOffset, pdfWidth, imgHeight);
    remainingHeight -= pdfHeight;

    while (remainingHeight > 0) {
      yOffset -= pdfHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'JPEG', 0, yOffset, pdfWidth, imgHeight);
      remainingHeight -= pdfHeight;
    }

    pdf.save(filename);
  } catch (err) {
    element.setAttribute('style', originalStyle);
    console.error('PDF export failed:', err);
    throw err;
  }
}
