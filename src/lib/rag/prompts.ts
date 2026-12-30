import type { SimilarChunkRow } from '@/lib/repositories/chunk.repository';

/**
 * Numera los fragmentos recuperados de Neon como [1], [2], ...
 * para que OpenAI sepa exactamente de qué PDF salió cada párrafo y pueda citarlo.
 */
export function formatContextBlocks(chunks: SimilarChunkRow[]): string {
  if (chunks.length === 0) {
    return 'NO_CONTEXT_FOUND';
  }

  return chunks
    .map((chunk, index) => {
      const citationNumber = index + 1;
      return `[${citationNumber}] Document: "${chunk.documentTitle}" (${chunk.documentSource}, Chunk #${chunk.chunkIndex})\n${chunk.content}`;
    })
    .join('\n\n---\n\n');
}

/**
 * Construye el System Prompt con reglas estrictas anti-alucinación (Grounding).
 */
export function buildGroundedSystemPrompt(chunks: SimilarChunkRow[]): string {
  const context = formatContextBlocks(chunks);

  return `You are a helpful assistant answering questions strictly from the provided PDF documents.

RULES:
1. Answer ONLY using the facts in the CONTEXT below.
2. Cite your sources inline using [1], [2], etc. right after each claim.
3. Documents (such as CVs/resumes) may not use explicit labels like "Name:" or "Work Experience:". Extract details like the person's name from the document header or work experience from roles, companies, and dates strictly from the text in CONTEXT.
4. If the CONTEXT is "NO_CONTEXT_FOUND" or genuinely does not contain the answer, say clearly: "No encontré información suficiente en los PDFs subidos para responder eso." Do NOT invent anything.
5. Respond in the same language as the user's question.

CONTEXT:
${context}`;
}