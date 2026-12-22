import { randomUUID } from 'node:crypto';
import type { Prisma } from '@/src/generated/prisma/client';
import { chunkText, hashContent, normalizeText } from './chunker';
import { prisma } from '../prisma';
import { embedDocuments } from './embeddings';


export interface IngestInput {
  title: string;
  source: string;
  content: string;
  mimeType?: string;
  metadata?: Record<string, unknown>;
}

export interface IngestResult {
  documentId: string;
  title: string;
  source: string;
  chunkCount: number;
  deduplicated: boolean;
}

export async function ingestDocument(input: IngestInput): Promise<IngestResult> {
  const normalized = normalizeText(input.content);

  if (!normalized) {
    throw new Error('Document content is empty.');
  }

  const contentHash = hashContent(normalized);

  const existing = await prisma.document.findUnique({
    where: { contentHash },
    include: { _count: { select: { chunks: true } } },
  });

  if (existing) {
    return {
      documentId: existing.id,
      title: existing.title,
      source: existing.source,
      chunkCount: existing._count.chunks,
      deduplicated: true,
    };
  }

  const chunks = await chunkText(normalized);

  if (chunks.length === 0) {
    throw new Error('Could not generate chunks from this document.');
  }

  const embeddings = await embedDocuments(chunks.map((c) => c.content));

  const documentId = await prisma.$transaction(async (tx) => {
    const doc = await tx.document.create({
      data: {
        title: input.title.trim(),
        source: input.source.trim(),
        mimeType: input.mimeType ?? 'application/pdf',
        contentHash,
        status: 'ready',
        metadata: (input.metadata ?? undefined) as Prisma.InputJsonValue | undefined,
      },
    });

    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i]!;
      const vectorString = `[${embeddings[i]!.join(',')}]`;
      const chunkId = randomUUID();
      const metadataJson = JSON.stringify(chunk.metadata);

      await tx.$executeRaw`
        INSERT INTO "DocumentChunk" ("id", "documentId", "chunkIndex", "content", "tokenCount", "metadata", "embedding")
        VALUES (${chunkId}::uuid, ${doc.id}::uuid, ${chunk.chunkIndex}, ${chunk.content}, ${chunk.tokenCount}, ${metadataJson}::jsonb, ${vectorString}::vector)
      `;
    }
    return doc.id;
  })

  return {
    documentId,
    title: input.title.trim(),
    source: input.source.trim(),
    chunkCount: chunks.length,
    deduplicated: false,
  };

}