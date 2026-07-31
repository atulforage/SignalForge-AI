import { GoogleGenerativeAI } from '@google/generative-ai';
import OpenAI from 'openai';

// Local TF-IDF / Hashing vectorizer fallback for zero-dependency local execution
export function generateLocalEmbedding(text: string, dimensions: number = 384): number[] {
  const words = text.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/).filter(Boolean);
  const vector = new Array(dimensions).fill(0);
  
  if (words.length === 0) return vector;

  for (const word of words) {
    let hash = 0;
    for (let i = 0; i < word.length; i++) {
      hash = (hash << 5) - hash + word.charCodeAt(i);
      hash |= 0;
    }
    const index = Math.abs(hash) % dimensions;
    vector[index] += 1;
  }

  // L2 normalize
  const norm = Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0));
  if (norm > 0) {
    for (let i = 0; i < dimensions; i++) {
      vector[i] /= norm;
    }
  }

  return vector;
}

export async function generateEmbedding(text: string): Promise<number[]> {
  const provider = process.env.AI_PROVIDER || 'gemini';
  const geminiKey = process.env.GEMINI_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;

  try {
    if (provider === 'gemini' && geminiKey) {
      const ai = new GoogleGenerativeAI(geminiKey);
      const model = ai.getGenerativeModel({ model: 'text-embedding-004' });
      const result = await model.embedContent(text);
      return result.embedding.values;
    }

    if (provider === 'openai' && openaiKey) {
      const openai = new OpenAI({ apiKey: openaiKey });
      const response = await openai.embeddings.create({
        model: 'text-embedding-3-small',
        input: text,
      });
      return response.data[0].embedding;
    }
  } catch (error) {
    console.warn('Embedding API call failed or missing key, falling back to local vectorizer:', error);
  }

  return generateLocalEmbedding(text);
}
