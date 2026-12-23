import { prisma } from '@/lib/prisma';
import { DocumentSummary } from '../interfaces/document.interface';

export async function listDocuments(): Promise<DocumentSummary[]> {
  const docs = await prisma.document.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      title: true,
      source: true,
      mimeType: true,
      status: true,
      metadata: true,
      createdAt: true,
      _count: { select: { chunks: true } },
    },
  });

  return docs.map((d) => ({
    id: d.id,
    title: d.title,
    source: d.source,
    mimeType: d.mimeType,
    status: d.status,
    metadata: d.metadata,
    createdAt: d.createdAt,
    chunkCount: d._count.chunks,
  }));
}

export async function deleteDocument(id: string): Promise<void> {
  await prisma.document.delete({ where: { id } });
}