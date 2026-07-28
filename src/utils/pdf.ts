import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export async function exportToPDF(
  element: HTMLElement,
  filename: string
): Promise<void> {
  // Clone into a visible fixed container so html2canvas can render it
  const container = document.createElement('div');
  container.style.cssText =
    'position:fixed;top:0;left:0;width:794px;z-index:999999;pointer-events:none;background:#fff;';

  const clone = element.cloneNode(true) as HTMLElement;
  clone.style.cssText = 'width:794px;position:static;left:auto;top:auto;';
  container.appendChild(clone);
  document.body.appendChild(container);

  try {
    await new Promise((r) => requestAnimationFrame(r));
    await new Promise((r) => requestAnimationFrame(r));

    const canvas = await html2canvas(clone, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      logging: false,
      width: 794,
      height: clone.scrollHeight,
      windowWidth: 794,
      scrollX: 0,
      scrollY: 0,
    });

    const imgData = canvas.toDataURL('image/jpeg', 0.95);
    const pdfWidth = 210;
    const pdfHeight = 297;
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
  } finally {
    document.body.removeChild(container);
  }
}
