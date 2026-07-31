import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';
import * as xlsx from 'xlsx';
import Papa from 'papaparse';

export interface ExtractedDocument {
  text: string;
  pageCount?: number;
  metadata: Record<string, any>;
}

export async function extractTextFromFile(
  buffer: Buffer,
  filename: string,
  fileType: string
): Promise<ExtractedDocument> {
  const extension = filename.split('.').pop()?.toLowerCase() || '';

  try {
    if (extension === 'pdf' || fileType.includes('pdf')) {
      const data = await pdfParse(buffer);
      return {
        text: data.text,
        pageCount: data.numpages,
        metadata: { info: data.info, pages: data.numpages },
      };
    }

    if (extension === 'docx' || fileType.includes('wordprocessingml') || fileType.includes('docx')) {
      const result = await mammoth.extractRawText({ buffer });
      return {
        text: result.value,
        metadata: { warnings: result.messages },
      };
    }

    if (extension === 'xlsx' || extension === 'xls' || fileType.includes('spreadsheet')) {
      const workbook = xlsx.read(buffer, { type: 'buffer' });
      let textContent = '';
      workbook.SheetNames.forEach((sheetName) => {
        const sheet = workbook.Sheets[sheetName];
        textContent += `--- Sheet: ${sheetName} ---\n`;
        textContent += xlsx.utils.sheet_to_csv(sheet) + '\n\n';
      });
      return {
        text: textContent,
        metadata: { sheetNames: workbook.SheetNames },
      };
    }

    if (extension === 'csv' || fileType.includes('csv')) {
      const csvText = buffer.toString('utf-8');
      const parsed = Papa.parse(csvText, { header: true });
      return {
        text: csvText,
        metadata: { rowCount: parsed.data.length, fields: parsed.meta.fields },
      };
    }

    // Default to plain text
    const text = buffer.toString('utf-8');
    return {
      text,
      metadata: { characterCount: text.length },
    };
  } catch (error: any) {
    console.error(`Error extracting text from ${filename}:`, error);
    // Fallback: simple text conversion if parser fails
    return {
      text: buffer.toString('utf-8', 0, Math.min(buffer.length, 50000)),
      metadata: { fallback: true, error: error.message },
    };
  }
}
