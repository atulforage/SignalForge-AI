import { VectorSearchResult } from './vectorStore';

export interface Citation {
  id: number;
  filename: string;
  page?: number;
  snippet: string;
  documentId: string;
  chunkId: string;
  score: number;
}

export function buildCitations(chunks: VectorSearchResult[]): Citation[] {
  return chunks.map((c, idx) => ({
    id: idx + 1,
    filename: c.metadata.filename || 'Source Document',
    page: c.metadata.page,
    snippet: c.content.slice(0, 220) + (c.content.length > 220 ? '...' : ''),
    documentId: c.documentId,
    chunkId: c.chunkId,
    score: Math.round((c.score || 0.75) * 100) / 100,
  }));
}
