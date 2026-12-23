export interface DocumentSummary {
  id: string;
  title: string;
  source: string;
  mimeType: string;
  status: string;
  metadata: unknown;
  createdAt: Date;
  chunkCount: number;
}
