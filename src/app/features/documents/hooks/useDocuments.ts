'use client';

import { useCallback, useEffect, useState } from 'react';
import { fetchDocuments, removeDocument, uploadPdf } from '../services/documents.service';
import type { DocumentItem } from '../types/document.types';

const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB

export function useDocuments() {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Recarga la lista de PDFs desde GET /api/documents
  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchDocuments();
      setDocuments(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load documents');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  // Valida el PDF en cliente antes de enviarlo al servidor
  async function handleUpload(file: File) {
    setFeedback(null);
    setError(null);

    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setError('Solo se permiten archivos PDF.');
      return;
    }

    if (file.size > MAX_PDF_BYTES) {
      setError('El PDF supera el límite de 10 MB.');
      return;
    }

    setUploading(true);
    try {
      const result = await uploadPdf(file);
      setFeedback(
        result.deduplicated
          ? `"${result.title}" ya estaba indexado (${result.chunkCount} chunks).`
          : `"${result.title}" indexado en ${result.chunkCount} chunks.`,
      );
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al subir el PDF');
    } finally {
      setUploading(false);
    }
  }

  // Elimina el PDF y refresca la lista
  async function handleDelete(id: string) {
    setError(null);
    try {
      await removeDocument(id);
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al eliminar');
    }
  }

  return { documents, loading, uploading, feedback, error, handleUpload, handleDelete };
}