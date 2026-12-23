'use client';

import { FileUp, Loader2 } from 'lucide-react';

interface PdfDropzoneProps {
  uploading: boolean;
  onSelectFile: (file: File) => void;
}

export function PdfDropzone({ uploading, onSelectFile }: PdfDropzoneProps) {
  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) onSelectFile(file);
    e.target.value = '';
  }

  return (
    <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center transition hover:border-indigo-500 hover:bg-indigo-50/40">
      {uploading ? (
        <>
          <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
          <span className="text-xs text-slate-600">
            Extrayendo texto y generando embeddings...
          </span>
        </>
      ) : (
        <>
          <FileUp className="h-6 w-6 text-indigo-600" />
          <span className="text-sm font-medium text-slate-800">Seleccionar PDF</span>
          <span className="text-xs text-slate-500">Máximo 10 MB · Texto seleccionable</span>
        </>
      )}
      <input
        type="file"
        accept="application/pdf,.pdf"
        disabled={uploading}
        onChange={handleChange}
        className="hidden"
      />
    </label>
  );
}