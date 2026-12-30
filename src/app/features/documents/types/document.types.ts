export interface DocumentItem {
  id: string;
  title: string;
  source: string;
  mimeType: string;
  status: string;
  chunkCount: number;
  createdAt: string;
}

/** Respuesta que devuelve POST /api/documents al subir un PDF */
export interface UploadPdfResponse {
  documentId: string;
  title: string;
  source: string;
  chunkCount: number;
  deduplicated: boolean;
}