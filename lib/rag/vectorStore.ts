import { prisma } from '../db/prisma';
import { generateEmbedding } from '../ai/embeddings';

export interface VectorSearchResult {
  chunkId: string;
  documentId: string;
  chunkIndex: number;
  content: string;
  score: number;
  metadata: {
    page?: number;
    section?: string;
    wordCount?: number;
    filename?: string;
  };
}

export function cosineSimilarity(vecA: number[], vecB: number[]): number {
  if (!vecA || !vecB || vecA.length !== vecB.length) return 0;
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

export async function searchVectorStore(
  userId: string,
  queryText: string,
  topK: number = 5,
  documentIdFilter?: string
): Promise<VectorSearchResult[]> {
  const queryEmbedding = await generateEmbedding(queryText);

  // Fetch document chunks belonging to user's documents
  const chunks = await prisma.documentChunk.findMany({
    where: {
      document: {
        userId,
        ...(documentIdFilter ? { id: documentIdFilter } : {}),
      },
    },
    include: {
      document: {
        select: {
          filename: true,
          title: true,
        },
      },
    },
  });

  const results: VectorSearchResult[] = [];

  for (const chunk of chunks) {
    let score = 0;

    if (chunk.embedding) {
      try {
        const chunkVec = JSON.parse(chunk.embedding) as number[];
        score = cosineSimilarity(queryEmbedding, chunkVec);
      } catch {
        score = 0;
      }
    } else {
      // Fallback keyword overlap score if embedding is null
      const queryWords = queryText.toLowerCase().split(/\s+/);
      const chunkWords = chunk.content.toLowerCase();
      let matches = 0;
      for (const word of queryWords) {
        if (word.length > 3 && chunkWords.includes(word)) matches++;
      }
      score = matches / (queryWords.length || 1);
    }

    let metaObj = {};
    try {
      metaObj = JSON.parse(chunk.metadata || '{}');
    } catch {
      metaObj = {};
    }

    results.push({
      chunkId: chunk.id,
      documentId: chunk.documentId,
      chunkIndex: chunk.chunkIndex,
      content: chunk.content,
      score,
      metadata: {
        ...metaObj,
        filename: chunk.document.filename || chunk.document.title,
      },
    });
  }

  // Sort descending by score
  results.sort((a, b) => b.score - a.score);

  return results.slice(0, topK);
}
