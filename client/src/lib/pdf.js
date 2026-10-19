import * as pdfjs from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

export const MAX_FILE_BYTES = 20 * 1024 * 1024;
export const MAX_PAGES = 400;
const MAX_CHARS = 1_200_000;
const MIN_CHARS = 200;

export class PdfError extends Error {}

// Returns a message for the student, or null when the file looks fine.
export async function validatePdfFile(file) {
  if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
    return 'Only PDF files are supported.';
  }
  if (file.size === 0) return 'This file is empty.';
  if (file.size > MAX_FILE_BYTES) return 'This file is larger than 20 MB. Upload fewer chapters at a time.';

  const header = new TextDecoder().decode(await file.slice(0, 5).arrayBuffer());
  if (header !== '%PDF-') return 'This file is not a valid PDF.';
  return null;
}

// Reads the text of every page in the browser. The PDF itself never leaves the student's device.
export async function extractPdfText(file, onProgress) {
  let pdf;
  try {
    pdf = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  } catch (error) {
    if (error?.name === 'PasswordException') {
      throw new PdfError('This PDF is password protected. Remove the password and try again.');
    }
    throw new PdfError('This PDF could not be read. It may be damaged.');
  }

  if (pdf.numPages > MAX_PAGES) {
    throw new PdfError(`This PDF has ${pdf.numPages} pages. The limit is ${MAX_PAGES}. Upload fewer chapters at a time.`);
  }

  const pages = [];
  let charCount = 0;
  for (let number = 1; number <= pdf.numPages; number += 1) {
    const page = await pdf.getPage(number);
    const content = await page.getTextContent();
    const text = content.items.map((item) => ('str' in item ? item.str + (item.hasEOL ? '\n' : ' ') : '')).join('');
    pages.push({ page: number, text });
    charCount += text.length;
    page.cleanup();

    if (charCount > MAX_CHARS) throw new PdfError('This PDF has too much text to process. Upload fewer chapters at a time.');
    onProgress?.(number / pdf.numPages);
  }

  if (charCount < MIN_CHARS) {
    throw new PdfError('No readable text was found. Scanned or image-only PDFs are not supported yet.');
  }
  return { pages, pageCount: pdf.numPages, charCount };
}
