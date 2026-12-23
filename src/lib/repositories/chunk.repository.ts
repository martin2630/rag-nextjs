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
 * TIPO DE BÚSQUEDA: Búsqueda Vectorial Semántica (Similarity Search) con pgvector.
 *
 * MÉTRICA USADA: Distancia Coseno (<=>)
 * - Mide el ángulo entre el vector de la pregunta y cada chunk (0 = idénticos, 2 = opuestos).
 * - Es el estándar para texto/embeddings de OpenAI porque no se ve afectada por la longitud del texto.
 * - Otras métricas en pgvector: L2 / Euclidiana (<->) y Producto Interno (<#>).
 *
 * ALGORITMO EN POSTGRES:
 * - Sin índice vectorial: Exact KNN (Sequential Scan), 100% exacto y rápido hasta ~50k chunks.
 * - A gran escala (millones de filas): se agrega un índice HNSW (ANN - búsqueda aproximada ultrarrápida).
 *
 * ESTRATEGIAS DE RETRIEVAL EN RAG:
 * 1. Vectorial (esta función): entiende sinónimos y significado.
 * 2. Léxica (tsvector / BM25): encuentra códigos exactos y nombres propios.
 * 3. Híbrida (Vectorial + Léxica con RRF): combina ambas (siguiente mejora post-MVP).
 */
export async function searchSimilarChunks(params: {
  queryVector: number[];
  topK?: number;
  maxDistance?: number;
}): Promise<SimilarChunkRow[]> {
  // Cantidad máxima de fragmentos a devolver (por defecto 5)
  const topK = params.topK ?? 5;

  // Umbral máximo de distancia coseno: descarta fragmentos irrelevantes para reducir alucinaciones
  const maxDistance = params.maxDistance ?? 0.65;

  // pgvector espera el vector como string '[0.12,-0.04,...]' para castearlo con ::vector
  const vectorString = `[${params.queryVector.join(',')}]`;

  // $queryRaw parametriza cada ${...} automáticamente (protección contra SQL Injection)
  return prisma.$queryRaw<SimilarChunkRow[]>`
    SELECT
      c."id" AS "chunkId",
      c."documentId" AS "documentId",
      d."title" AS "documentTitle",
      d."source" AS "documentSource",
      c."chunkIndex" AS "chunkIndex",
      c."content" AS "content",
      -- (1 - distancia coseno) convierte la distancia en puntaje de similitud de 0 a 1
      (1 - (c."embedding" <=> ${vectorString}::vector))::float8 AS "similarity"
    FROM "DocumentChunk" c
    -- Traemos título y archivo del PDF padre en la misma consulta (evita consultas N+1)
    INNER JOIN "Document" d ON d."id" = c."documentId"
    -- Filtro anti-ruido: solo fragmentos más cercanos que el umbral
    WHERE (c."embedding" <=> ${vectorString}::vector) < ${maxDistance}
    -- Ordenamos del más cercano (menor distancia) al más lejano
    ORDER BY c."embedding" <=> ${vectorString}::vector ASC
    -- Limitamos al Top K para controlar el tamaño del contexto enviado al LLM
    LIMIT ${topK}
  `;
}