import { extractText } from 'unpdf'

export const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB

export interface ParsedPdf {
  text: string;
  totalPages: number;
}

/**
 * Valida un archivo PDF y extrae su texto limpiando caracteres nulos.
 * Lanza error claro si excede el tamaño máximo o si es un PDF escaneado sin texto.
 */
export async function parsePdfFile(file: File){
  const isPdfMime = file.type === 'application/pdf'
  const isPdfExt = file.name.toLowerCase().endsWith(".pdf")

  if(!isPdfMime && !isPdfExt){
    throw new Error("Only PDF files are supported.")
  }

  // validate is pdf has pages
  if(file.size === 0){
    throw new Error("The uploaded PDF file is empty.")
  }

  if (file.size > MAX_PDF_BYTES) {
    throw new Error('PDF exceeds the 10 MB size limit.');
  }

  const buffer = await file.arrayBuffer()

  const { totalPages, text } = await extractText(new Uint8Array(buffer), {
    mergePages: true,
  })

  const cleaned = text.replace(/\u0000/g, '').trim();

  if (cleaned.length < 20) {
    throw new Error(
      'No selectable text found in this PDF. Scanned/image-only PDFs require OCR before ingestion.',
    );
  }

  return {
    text: cleaned,
    totalPages,
  };



}