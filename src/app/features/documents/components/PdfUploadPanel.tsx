'use client';

import { Loader2 } from 'lucide-react';
import { useDocuments } from '../hooks/useDocuments';
import { DocumentCard } from './DocumentCard';
import { PdfDropzone } from './PdfDropzone';

export function PdfUploadPanel() {
  const { documents, loading, uploading, feedback, error, handleUpload, handleDelete } =
    useDocuments();

  return (
    <aside className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div>
        <h2 className="text-base font-semibold text-slate-900">Documentos PDF</h2>
        <p className="mt-1 text-xs text-slate-500">
          Sube tus PDFs para extraer texto, generar chunks y vectorizarlos en Neon.
        </p>
      </div>

      <PdfDropzone uploading={uploading} onSelectFile={handleUpload} />

      {feedback && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700">
          {feedback}
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          {error}
        </div>
      )}

      <div className="flex-1 space-y-2 overflow-y-auto">
        <div className="text-xs font-medium text-slate-500">Indexados ({documents.length})</div>

        {loading ? (
          <div className="flex items-center gap-2 py-4 text-xs text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" /> Cargando documentos...
          </div>
        ) : documents.length === 0 ? (
          <p className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs text-slate-500">
            Aún no hay PDFs subidos. Sube tu primer PDF arriba para empezar.
          </p>
        ) : (
          documents.map((doc) => (
            <DocumentCard key={doc.id} document={doc} onDelete={handleDelete} />
          ))
        )}
      </div>
    </aside>
  );
}