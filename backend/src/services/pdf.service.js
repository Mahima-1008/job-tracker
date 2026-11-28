import { PDFParse } from 'pdf-parse';
import { ApiError } from '../utils/ApiError.js';

const MAX_RESUME_TEXT_LENGTH = 20000;

/**
 * Extracts plain text from a PDF buffer in memory without persisting the extracted text.
 */
export async function extractTextFromPdfBuffer(buffer) {
  let parser;
  try {
    parser = new PDFParse({ data: new Uint8Array(buffer) });
    const result = await parser.getText();
    const text = (result?.text || '').replace(/\s+\n/g, '\n').trim();

    if (!text) {
      throw new ApiError(
        422,
        'Could not extract readable text from this PDF. Please upload a text-based PDF.'
      );
    }

    return text.slice(0, MAX_RESUME_TEXT_LENGTH);
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(422, 'Failed to parse PDF document. Please verify the file is valid.');
  } finally {
    if (parser && typeof parser.destroy === 'function') {
      await parser.destroy().catch(() => {});
    }
  }
}
