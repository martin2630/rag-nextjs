import { prisma } from "@/lib/prisma";
import { ingestDocument } from "@/lib/rag/ingest";
import { parsePdfFile } from "@/lib/rag/pdf";
import { documentIdSchema } from "@/lib/schemas/document.schema";
import { deleteDocument, listDocuments } from "@/lib/services/document.services";
import { NextRequest, NextResponse } from "next/server";
const SELECT_DOCUMENTS = {
  id: true,
  title: true,
  source: true,
  mimeType: true,
  contentHash: true,
  status: true,
  metadata: true,
  createdAt: true,
  updatedAt: true,
  _count: { select: { chunks: true } },
}


export async function GET(){
  try {
    const documents = await listDocuments()
    return NextResponse.json({ documents })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch documents"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}


export async function POST(req: NextRequest){
  try {
    
    const formData = await req.formData();
    const file = formData.get('file');

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Please upload a PDF file.' }, { status: 400 });
    }

    const parsedPdf = await parsePdfFile(file);
    const customTitle = (formData.get('title') as string | null)?.trim();
    const title = customTitle || file.name.replace(/\.pdf$/i, '');

     const result = await ingestDocument({
      title,
      source: file.name,
      content: parsedPdf.text,
      mimeType: 'application/pdf',
      metadata: { totalPages: parsedPdf.totalPages },
    });

    return NextResponse.json(result, { status: result.deduplicated ? 200 : 201 });

  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to ingest PDF';
    const isClientError =
      message.includes('PDF') || message.includes('10 MB') || message.includes('empty');
    return NextResponse.json({ error: message }, { status: isClientError ? 422 : 500 });
  }
}


export async function DELETE(req: NextRequest) {
  try {

    const id = req.nextUrl.searchParams.get('id');
    const parsed = documentIdSchema.safeParse({ uuid: id });

    if (!parsed.success) {
      return NextResponse.json({ error: 'Valid document UUID is required' }, { status: 400 });
    }

    await deleteDocument(parsed.data.uuid);
    return NextResponse.json({ deletedId: parsed.data.uuid });

  } catch (error) {

    const message = error instanceof Error ? error.message : 'Failed to delete document';
    return NextResponse.json({ error: message }, { status: 500 });
    
  }
}