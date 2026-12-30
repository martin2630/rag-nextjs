import { prisma } from '@/lib/prisma';

export interface SimilarChunkRow {
  chunkId: string;
  documentId: string;
  documentTitle: string;
  documentSource: string;
  chunkIndex: number;
  content: string;
  similarity: number;
}

/**
 * Búsqueda Vectorial Semántica (Similarity Search) con pgvector usando distancia coseno (<=>).
 */
export async function searchSimilarChunks(params: {
  queryVector: number[];
  topK?: number;
  maxDistance?: number;
}): Promise<SimilarChunkRow[]> {
  const topK = params.topK ?? 8;
  const maxDistance = params.maxDistance ?? 0.85;
  const vectorString = `[${params.queryVector.join(',')}]`;

  return prisma.$queryRaw<SimilarChunkRow[]>`
    SELECT
      c."id" AS "chunkId",
      c."documentId" AS "documentId",
      d."title" AS "documentTitle",
      d."source" AS "documentSource",
      c."chunkIndex" AS "chunkIndex",
      c."content" AS "content",
      (1 - (c."embedding" <=> ${vectorString}::vector))::float8 AS "similarity"
    FROM "DocumentChunk" c
    INNER JOIN "Document" d ON d."id" = c."documentId"
    WHERE (c."embedding" <=> ${vectorString}::vector) < ${maxDistance}
    ORDER BY c."embedding" <=> ${vectorString}::vector ASC
    LIMIT ${topK}
  `;
}

/**
 * Obtiene el primer fragmento (chunkIndex = 0) de los documentos más recientes.
 * Útil para preguntas generales (ej. nombre en un CV, encabezado o resumen inicial).
 */
export async function getIntroChunks(
  queryVector: number[],
  limit = 3,
): Promise<SimilarChunkRow[]> {
  const vectorString = `[${queryVector.join(',')}]`;

  return prisma.$queryRaw<SimilarChunkRow[]>`
    SELECT
      c."id" AS "chunkId",
      c."documentId" AS "documentId",
      d."title" AS "documentTitle",
      d."source" AS "documentSource",
      c."chunkIndex" AS "chunkIndex",
      c."content" AS "content",
      (1 - (c."embedding" <=> ${vectorString}::vector))::float8 AS "similarity"
    FROM "DocumentChunk" c
    INNER JOIN "Document" d ON d."id" = c."documentId"
    WHERE c."chunkIndex" = 0
    ORDER BY d."createdAt" DESC
    LIMIT ${limit}
  `;
}


/**
 * Obtiene el primer fragmento (chunkIndex = 0) de los documentos más recientes.
 * Útil para preguntas generales (ej. nombre en un CV, encabezado o resumen inicial).
 */
export async function getIntroChunks(
  queryVector: number[],
  limit = 3,
): Promise<SimilarChunkRow[]> {
  const vectorString = `[${queryVector.join(',')}]`;

  return prisma.$queryRaw<SimilarChunkRow[]>`
    SELECT
      c."id" AS "chunkId",
      c."documentId" AS "documentId",
      d."title" AS "documentTitle",
      d."source" AS "documentSource",
      c."chunkIndex" AS "chunkIndex",
      c."content" AS "content",
      (1 - (c."embedding" <=> ${vectorString}::vector))::float8 AS "similarity"
    FROM "DocumentChunk" c
    INNER JOIN "Document" d ON d."id" = c."documentId"
    WHERE c."chunkIndex" = 0
    ORDER BY d."createdAt" DESC
    LIMIT ${limit}
  `;
}