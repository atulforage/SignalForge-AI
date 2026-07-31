import { searchVectorStore, VectorSearchResult } from './vectorStore';

export interface RetrievedContext {
  chunks: VectorSearchResult[];
  formattedContext: string;
  sourceDocuments: string[];
}

export async function retrieveGroundedContext(
  userId: string,
  query: string,
  topK: number = 5,
  documentId?: string
): Promise<RetrievedContext> {
  const chunks = await searchVectorStore(userId, query, topK, documentId);

  const sourceDocsSet = new Set<string>();
  let formattedContext = '';

  chunks.forEach((c, index) => {
    const filename = c.metadata.filename || 'Document';
    sourceDocsSet.add(filename);
    const pageStr = c.metadata.page ? ` (Page ${c.metadata.page})` : '';

    formattedContext += `--- [CITATION ${index + 1}] Source: ${filename}${pageStr} ---\n`;
    formattedContext += `${c.content}\n\n`;
  });

  return {
    chunks,
    formattedContext,
    sourceDocuments: Array.from(sourceDocsSet),
  };
}
