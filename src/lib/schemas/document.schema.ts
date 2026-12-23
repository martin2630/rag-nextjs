import { z } from 'zod'
import { MAX_PDF_BYTES } from '../rag/pdf'

export const documentIdSchema = z.object({
  uuid: z.uuid('Valid document UUID is required')
})

export const uploadDocumentSchema = z.object({
  file: z
  .instanceof(File, { message: "Please upload a PDF file."})
  .refine((f) => f.size > 0, 'The uploaded PDF file is empty.')
  .refine((f) => f.size <= MAX_PDF_BYTES, 'PDF exceeds the 10 MB size limit.')
  .refine(
    (f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf'),
    'Only PDF files are supported.',
  ),
  title: z.string().trim().max(200).optional(),
})
