/**
 * searchVectors — exported for unit tests with pre-loaded chunk objects.
 * Performs cosine similarity ranking over a list of chunk objects.
 */
export interface TestChunk {
  id: string;
  documentId: string;
  text: string;
  embedding: string; // JSON string of number[]
}

function cosineSimilarity(a: number[], b: number[]): number {
  if (!a || !b || a.length !== b.length) return 0;
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  if (na === 0 || nb === 0) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

function simpleEmbedding(text: string): number[] {
  // Tiny TF-IDF-like vector for test purposes
  const words = text.toLowerCase().split(/\s+/);
  const dim = 8;
  const vec = new Array(dim).fill(0);
  for (const word of words) {
    const h = [...word].reduce((a, c) => a + c.charCodeAt(0), 0);
    vec[h % dim] += 1 / (words.length + 1);
  }
  return vec;
}

export async function searchVectors(
  query: string,
  chunks: TestChunk[],
  topK: number = 5
): Promise<(TestChunk & { score: number })[]> {
  const queryVec = simpleEmbedding(query);

  const ranked = chunks.map((chunk) => {
    let score = 0;
    try {
      const chunkVec = JSON.parse(chunk.embedding) as number[];
      score = cosineSimilarity(queryVec, chunkVec);
    } catch {
      score = 0;
    }
    return { ...chunk, score };
  });

  return ranked.sort((a, b) => b.score - a.score).slice(0, topK);
}
