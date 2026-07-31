import { describe, it, expect } from 'vitest';
import { chunkText } from '../lib/rag/chunker';
import { searchVectors } from '../lib/rag/vectorEngine';

describe('RAG Chunker & Vector Engine Tests', () => {
it('should split document text into chunks correctly', () => {
const text =
'SignalForge AI is an Enterprise Decision Intelligence Platform. ' +
'It processes PDF, Word, Excel, and CSV files to extract grounded insights, ' +
'evaluate risks, and generate executive briefs.';

const chunks = chunkText(
  text,
  'test-document-id',
  'signalforge-test.txt'
);

expect(chunks.length).toBeGreaterThan(0);
expect(chunks[0].chunkIndex).toBe(0);
expect(chunks[0].content).toContain('SignalForge');


});

it('should rank relevant vector chunks using cosine similarity', async () => {
const mockChunks = [
{
id: '1',
documentId: 'doc1',
text: 'Financial gross revenue grew by 24% in Q2.',
embedding: JSON.stringify([0.9, 0.1, 0.0]),
},
{
id: '2',
documentId: 'doc1',
text: 'Operational supply chain faced 10 days lag.',
embedding: JSON.stringify([0.0, 0.8, 0.2]),
},
];

const results = await searchVectors(
  'What was Q2 revenue growth?',
  mockChunks,
  1
);

expect(results.length).toBe(1);
expect(results[0].text).toContain('revenue');

});
});
