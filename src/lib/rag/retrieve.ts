import {
  getIntroChunks,
  searchSimilarChunks,
  type SimilarChunkRow,
} from '@/lib/repositories/chunk.repository';
import { embedQuery } from './embeddings';

export interface RetrieveOptions {
  /** Cuántos fragmentos del PDF queremos traer (por defecto 8) */
  topK?: number;
  /** Distancia coseno máxima permitida (0 = idéntico, 2 = opuesto) */
  maxDistance?: number;
}

export interface RetrieveResult {
  chunks: SimilarChunkRow[];
  /** Tiempo en ms que tardó embedding + búsqueda en pgvector */
  retrievalMs: number;
}

/**
 * 1. Convierte la pregunta del usuario en un vector (OpenAI).
 * 2. Busca los chunks más cercanos en Neon (pgvector), con fallback si el umbral es muy estricto.
 * 3. Asegura incluir los chunks iniciales (chunkIndex = 0) para responder preguntas de encabezado/identidad.
 */
export async function retrieveRelevantChunks(
  query: string,
  options: RetrieveOptions = {},
): Promise<RetrieveResult> {
  const trimmed = query.trim();
  if (!trimmed) {
    return { chunks: [], retrievalMs: 0 };
  }

  const startedAt = performance.now();
  const topK = options.topK ?? 8;
  const maxDistance = options.maxDistance ?? 0.85;

  const queryVector = await embedQuery(trimmed);

  let chunks = await searchSimilarChunks({
    queryVector,
    topK,
    maxDistance,
  });

  // Fallback: si el umbral descartó todo pero hay documentos en BD, traer los topK más cercanos
  if (chunks.length === 0) {
    chunks = await searchSimilarChunks({
      queryVector,
      topK,
      maxDistance: 2,
    });
  }

  // Asegurar que el inicio de cada documento reciente (chunk #0) esté disponible para preguntas generales
  const introChunks = await getIntroChunks(queryVector, 3);
  const seenIds = new Set(chunks.map((c) => c.chunkId));
  const merged = [...chunks];

  for (const intro of introChunks) {
    if (!seenIds.has(intro.chunkId)) {
      seenIds.add(intro.chunkId);
      merged.push(intro);
    }
  }

  return {
    chunks: merged,
    retrievalMs: Math.round(performance.now() - startedAt),
  };
}
