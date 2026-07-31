export interface Chunk {
  chunkIndex: number;
  content: string;
  metadata: {
    page?: number;
    section?: string;
    wordCount: number;
    filename: string;
    documentId: string;
  };
}

export function chunkText(
  text: string,
  documentId: string,
  filename: string,
  chunkSize: number = 500, // Approximate words/tokens
  chunkOverlap: number = 100
): Chunk[] {
  if (!text || text.trim().length === 0) return [];

  // Split text into sentences or paragraphs for cleaner boundaries
  const paragraphs = text.split(/\n\n+/);
  const chunks: Chunk[] = [];

  let currentWords: string[] = [];
  let chunkIndex = 0;
  let estimatedPage = 1;

  for (const paragraph of paragraphs) {
    const words = paragraph.split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;

    if (currentWords.length + words.length <= chunkSize) {
      currentWords.push(...words);
    } else {
      if (currentWords.length > 0) {
        const content = currentWords.join(' ');
        chunks.push({
          chunkIndex,
          content,
          metadata: {
            page: estimatedPage,
            wordCount: currentWords.length,
            filename,
            documentId,
          },
        });
        chunkIndex++;
        
        // Advance estimated page roughly every 400 words
        if (chunkIndex % 2 === 0) estimatedPage++;

        // Keep overlap words from previous chunk
        const overlapCount = Math.min(chunkOverlap, currentWords.length);
        currentWords = currentWords.slice(currentWords.length - overlapCount);
      }
      currentWords.push(...words);
    }
  }

  // Push final remaining chunk
  if (currentWords.length > 0) {
    chunks.push({
      chunkIndex,
      content: currentWords.join(' '),
      metadata: {
        page: estimatedPage,
        wordCount: currentWords.length,
        filename,
        documentId,
      },
    });
  }

  return chunks;
}
