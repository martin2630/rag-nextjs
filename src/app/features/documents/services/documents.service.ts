import type { DocumentItem, UploadPdfResponse } from '../types/document.types';

/** Lista todos los PDFs guardados en Neon */
export async function fetchDocuments(): Promise<DocumentItem[]> {
  const res = await fetch('/api/documents');
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error loading documents');
  return data.documents ?? [];
}

/** Envía un archivo PDF por FormData para extraer texto, chunkear y vectorizar */
export async function uploadPdf(file: File): Promise<UploadPdfResponse> {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch('/api/documents', {
    method: 'POST',
    body: formData,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error al procesar el PDF');
  return data as UploadPdfResponse;
}

/** Elimina un PDF y sus chunks en cascada */
export async function removeDocument(id: string): Promise<void> {
  const res = await fetch(`/api/documents?id=${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  if (!res.ok) {
    const data = await res.json();
    throw new Error(data.error || 'No se pudo eliminar');
  }
}