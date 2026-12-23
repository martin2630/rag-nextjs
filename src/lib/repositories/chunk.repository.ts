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
 * Busca en Neon (pgvector) los fragmentos de PDF más parecidos al vector de la pregunta.
 */
export async function searchSimilarChunks(params: {
  queryVector: number[];
  topK?: number;
  maxDistance?: number;
}): Promise<SimilarChunkRow[]> {
  // Cantidad máxima de fragmentos a devolver (por defecto 5)
  const topK = params.topK ?? 5;

  // Umbral máximo de distancia coseno: 0 = idénticos, 2 = opuestos.
  // Si supera 0.65, el fragmento no se parece lo suficiente y se descarta para evitar alucinaciones.
  const maxDistance = params.maxDistance ?? 0.65;

  // pgvector espera el vector como string con formato '[0.12,-0.04,...]' para castearlo a ::vector
  const vectorString = `[${params.queryVector.join(',')}]`;

  // $queryRaw parametriza cada ${...} automáticamente, protegiendo contra SQL Injection
  return prisma.$queryRaw<SimilarChunkRow[]>`
    SELECT
      c."id" AS "chunkId",
      c."documentId" AS "documentId",
      d."title" AS "documentTitle",
      d."source" AS "documentSource",
      c."chunkIndex" AS "chunkIndex",
      c."content" AS "content",
      -- <=> calcula la distancia coseno. Al hacer (1 - distancia) obtenemos similitud de 0 a 1 (::float8 evita BigInt/Decimal raro en JS)
      (1 - (c."embedding" <=> ${vectorString}::vector))::float8 AS "similarity"
    FROM "DocumentChunk" c
    -- Traemos título y archivo del PDF padre en la misma consulta (evita N+1)
    INNER JOIN "Document" d ON d."id" = c."documentId"
    -- Filtramos solo los fragmentos que sí son relevantes (distancia menor al umbral)
    WHERE (c."embedding" <=> ${vectorString}::vector) < ${maxDistance}
    -- Ordenamos del más cercano (menor distancia) al más lejano
    ORDER BY c."embedding" <=> ${vectorString}::vector ASC
    -- Limitamos al Top K para no saturar el prompt del LLM
    LIMIT ${topK}
  `;
}