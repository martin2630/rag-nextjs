import { FileUp, Loader2 } from 'lucide-react'
import React from 'react'

interface Props{
  uploading: boolean;
  onSelectFile: (file: File)=>void;
}

const PdfDropzone = ({ uploading, onSelectFile}: Props) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if(file){
      onSelectFile(file)
    }
    e.target.value= "";
  }

  return (
    <label className='flex flex-col items-center justify-center bg-slate-50 border-2 border-dashed p-6 rounded-lg border-slate-300 cursor-pointer hover:border-indigo-400 hover:bg-slate-50/40 gap-2'>
      {uploading  ? (
        <>
          <Loader2 className='w-6 h-6 text-indigo-500' />
          <div className='text-slate-700 text-xs'>Extrayendo texto y generando embeddings...</div>
        </>
      ) : (
        <>
          <FileUp className='w-6 h-6 text-indigo-500' />
          <div className='text-slate-700 text-xs'>Seleccionar PDF</div>
          <div className='text-slate-500 text-xs'>Máximo 10 MB · Texto seleccionable</div>
        </>
      )}
      <input
        type="file"
        accept='application/pdf'
        onChange={handleChange}
        className='hidden'
        disabled={uploading}
      />
    </label>
  )

}

export default PdfDropzone