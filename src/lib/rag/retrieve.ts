import { searchSimilarChunks, type SimilarChunkRow } from '@/lib/repositories/chunk.repository';
import { embedQuery } from './embeddings';

export interface RetrieveOptions {
  /** Cuántos fragmentos del PDF queremos traer (por defecto 5) */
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
 * 2. Busca los chunks más cercanos en Neon (pgvector).
 */
export async function retrieveRelevantChunks(
  query: string,
  options: RetrieveOptions = {},
): Promise<RetrieveResult> {
  // Limpiamos espacios; si no hay texto, evitamos gastar una llamada a OpenAI
  const trimmed = query.trim();
  if (!trimmed) {
    return { chunks: [], retrievalMs: 0 };
  }

  // Medimos cuánto tarda toda la fase de retrieval
  const startedAt = performance.now();

  // Paso 1: Traducir la pregunta a un vector de 1,536 números
  const queryVector = await embedQuery(trimmed);

  // Paso 2: Consultar en Neon los chunks más cercanos a ese vector
  const chunks = await searchSimilarChunks({
    queryVector,
    topK: options.topK ?? 5,
    maxDistance: options.maxDistance ?? 0.65,
  });

  return {
    chunks,
    retrievalMs: Math.round(performance.now() - startedAt),
  };
}