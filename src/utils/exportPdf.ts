import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';

async function captureElementPng(element: HTMLElement): Promise<string> {
  return await toPng(element, {
    pixelRatio: 2.2,
    backgroundColor: '#ffffff',
    skipFonts: true,
  });
}

function loadImageDimensions(
  src: string
): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.width, height: img.height });
    img.onerror = reject;
    img.src = src;
  });
}

export async function exportBulletinToPdf(
  page1El: HTMLElement,
  page2El: HTMLElement,
  fileNameBase: string
): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const [img1, img2] = await Promise.all([
    captureElementPng(page1El),
    captureElementPng(page2El),
  ]);

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const a4Width = pdf.internal.pageSize.getWidth();
  const a4Height = pdf.internal.pageSize.getHeight();

  const pages = [img1, img2];
  for (let i = 0; i < pages.length; i++) {
    if (i > 0) {
      pdf.addPage();
    }
    const { width, height } = await loadImageDimensions(pages[i]);
    const scale = Math.min(a4Width / width, a4Height / height);
    const renderWidth = width * scale;
    const renderHeight = height * scale;
    const offsetX = (a4Width - renderWidth) / 2;
    pdf.addImage(pages[i], 'PNG', offsetX, 0, renderWidth, renderHeight);
  }

  const sanitizedName = fileNameBase
    .replace(/[\\/:*?"<>|]/g, '_')
    .trim()
    .replace(/\s+/g, '_');

  pdf.save(`${sanitizedName || '중앙교회_전도회주일_순서지'}.pdf`);
}
