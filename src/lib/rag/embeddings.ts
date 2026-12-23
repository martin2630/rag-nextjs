import { openai } from '@ai-sdk/openai';
import { embed, embedMany } from 'ai';

export const EMBEDDING_MODEL_ID = 'text-embedding-3-small';
const BATCH_SIZE = 64;

// Se usa cuando el usuario hace una pregunta en el chat (solo 1 texto).
export async function embedQuery(text: string): Promise<number[]> {
   if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is not set in .env');
  }

  const { embedding } = await embed({
    model: openai.embedding(EMBEDDING_MODEL_ID),
    value: text.trim(),
  });

  return embedding;
}


// Se usa cuando subes un PDF (pueden ser 50 o 300 chunks). 
// En lugar de hacer 300 peticiones una por una, los mandamos en grupos de 64 (BATCH_SIZE = 64) 
// para ir mucho más rápido y no chocar con límites de OpenAI.

export async function embedDocuments(texts: string[]): Promise<number[][]> {
  if (texts.length === 0) return [];
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is not set in .env');
  }

  const allEmbeddings: number[][] = [];

  for (let i = 0; i < texts.length; i += BATCH_SIZE) {
    const batch = texts.slice(i, i + BATCH_SIZE);
    const { embeddings } = await embedMany({
      model: openai.embedding(EMBEDDING_MODEL_ID),
      values: batch,
    });
    allEmbeddings.push(...embeddings);
  }

  return allEmbeddings;
}