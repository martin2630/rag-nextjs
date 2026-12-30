export interface CitationMeta {
  index: number;
  chunkId: string;
  documentTitle: string;
  documentSource: string;
  chunkIndex: number;
  similarity: number;
  preview: string;
}

export interface ChatMessageMetadata {
  retrievalMs?: number;
  citations?: CitationMeta[];
}
