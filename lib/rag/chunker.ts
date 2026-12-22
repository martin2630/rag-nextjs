import { createHash } from 'node:crypto'
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';

export interface TextChunk {
  chunkIndex: number;
  content: string;
  tokenCount: number;
  metadata: Record<string, unknown>;
}

export interface ChunkerOptions {
  chunkSize?: number;
  chunkOverlap?: number;
}

export function estimateTokens(text: string): number {
  return Math.max(1, Math.ceil(text.length / 4));
}

export function hashContent(content: string): string {
  return createHash('sha256').update(content.trim()).digest('hex');
}

export function normalizeText(raw: string): string {
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/\u0000/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export async function chunkText(rawText: string, options: ChunkerOptions = {}): Promise<TextChunk[]> {
 
  const text = normalizeText(rawText)

  if(!text) return []

  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: options.chunkSize ?? 1200, 
    chunkOverlap: options.chunkOverlap ?? 200,
  })

  const docs = await splitter.createDocuments([text])

  return docs.map((doc, index)=>({
    chunkIndex: index,
    content: doc.pageContent.trim(),
    tokenCount: estimateTokens(doc.pageContent),
    metadata: doc.metadata
  }))
}
