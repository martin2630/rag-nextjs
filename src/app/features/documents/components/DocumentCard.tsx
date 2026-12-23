'use client';

import { FileText, Trash2 } from 'lucide-react';
import type { DocumentItem } from '../types/document.types';

interface DocumentCardProps {
  document: DocumentItem;
  onDelete: (id: string) => void;
}

export function DocumentCard({ document, onDelete }: DocumentCardProps) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3 shadow-xs">
      <div className="flex min-w-0 items-start gap-2.5">
        <FileText className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
        <div className="min-w-0">
          <div className="truncate text-xs font-medium text-slate-900">{document.title}</div>
          <div className="truncate text-[11px] text-slate-500">
            {document.chunkCount} chunks · {document.source}
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={() => onDelete(document.id)}
        aria-label={`Eliminar ${document.title}`}
        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}