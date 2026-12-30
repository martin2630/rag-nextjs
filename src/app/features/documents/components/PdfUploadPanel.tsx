'use client'

import React from 'react'
import { Loader2 } from 'lucide-react'
import DocumentCard from './DocumentCard'
import { useDocuments } from '../hooks/useDocuments'
import PdfDropzone from './PdfDropzone'

const PdfUploadPanel = () => {
  const {documents, feedback, error, uploading, loading, handleDelete, handleUpload} = useDocuments()

  return (
    <div className='flex cursor-pointer flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs'>
      <div>
        <h2 className='text-base font-semibold text-slate-900'>Documents PDF</h2>
        <p className='text-slate-500 mt-1 text-xs'>Sube tus PDFs para extraer texto, generar chunks у vectorizarlos en Neon</p>
      </div>
      
      <PdfDropzone onSelectFile={handleUpload} uploading={uploading} />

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

      <div className='flex-1 space-y-2 overflow-y-auto'>
        <p className='text-xs font-medium text-slate-500'>Indexados ({documents.length})</p>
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
    </div>
  )
}

export default PdfUploadPanel