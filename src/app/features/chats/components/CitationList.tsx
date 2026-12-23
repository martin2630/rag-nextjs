'use client';

import { FileText } from 'lucide-react';
import type { CitationMeta } from '../types/chat.types';

interface CitationListProps {
  citations: CitationMeta[];
  retrievalMs?: number;
}

/** Muestra un desplegable con los fragmentos exactos del PDF que respaldan la respuesta */
export function CitationList({ citations, retrievalMs }: CitationListProps) {
  if (citations.length === 0) return null;

  return (
    <details className="mt-2 rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs">
      <summary className="cursor-pointer font-medium text-slate-700">
        {citations.length} fuentes del PDF {retrievalMs !== undefined ? `(${retrievalMs}ms)` : ''}
      </summary>
      <div className="mt-2 space-y-2">
        {citations.map((c) => (
          <div
            key={c.chunkId}
            className="rounded border border-slate-200 bg-white p-2 text-slate-700"
          >
            <div className="flex items-center justify-between gap-2 font-medium text-indigo-600">
              <span className="inline-flex items-center gap-1 truncate">
                <FileText className="h-3 w-3 shrink-0" /> [{c.index}] {c.documentTitle} (chunk #
                {c.chunkIndex})
              </span>
              <span className="shrink-0 font-mono text-[11px] text-emerald-600">
                {Math.round(c.similarity * 100)}% match
              </span>
            </div>
            <p className="mt-1 line-clamp-3 text-slate-500">{c.preview}...</p>
          </div>
        ))}
      </div>
    </details>
  );
}