import { prisma } from '../db/prisma';
import { extractTextFromFile } from '../rag/loader';
import { cleanText } from '../rag/cleaner';
import { chunkText } from '../rag/chunker';
import { generateEmbedding } from '../ai/embeddings';

export async function processAndIndexDocument(
  documentId: string,
  buffer: Buffer,
  filename: string,
  fileType: string
) {
  try {
    // 1. Update status: Extracting
    await prisma.document.update({
      where: { id: documentId },
      data: { status: 'Extracting' },
    });

    const extracted = await extractTextFromFile(buffer, filename, fileType);
    const cleanedText = cleanText(extracted.text);

    if (!cleanedText) {
      throw new Error('No readable text content extracted from document.');
    }

    // Generate brief document summary snippet
    const summarySnippet = cleanedText.slice(0, 300) + (cleanedText.length > 300 ? '...' : '');

    // 2. Update status: Chunking
    await prisma.document.update({
      where: { id: documentId },
      data: { status: 'Chunking', summary: summarySnippet },
    });

    const rawChunks = chunkText(cleanedText, documentId, filename);

    // 3. Update status: Embedding
    await prisma.document.update({
      where: { id: documentId },
      data: { status: 'Embedding' },
    });

    // Clear existing chunks if re-indexing
    await prisma.documentChunk.deleteMany({
      where: { documentId },
    });

    // Create chunks with embeddings
    for (const chunk of rawChunks) {
      const vec = await generateEmbedding(chunk.content);
      await prisma.documentChunk.create({
        data: {
          documentId,
          chunkIndex: chunk.chunkIndex,
          content: chunk.content,
          metadata: JSON.stringify(chunk.metadata),
          embedding: JSON.stringify(vec),
        },
      });
    }

    // 4. Update status: Indexed
    await prisma.document.update({
      where: { id: documentId },
      data: {
        status: 'Indexed',
        chunkCount: rawChunks.length,
        errorMessage: null,
      },
    });

    // Log Activity
    const doc = await prisma.document.findUnique({ where: { id: documentId } });
    if (doc) {
      await prisma.activityLog.create({
        data: {
          userId: doc.userId,
          action: 'Index',
          details: `Successfully extracted and indexed ${rawChunks.length} knowledge chunks from ${filename}`,
          targetId: documentId,
          targetType: 'Document',
        },
      });
    }
  } catch (error: any) {
    console.error(`Failed to process document ${documentId}:`, error);
    await prisma.document.update({
      where: { id: documentId },
      data: {
        status: 'Failed',
        errorMessage: error.message || 'Processing failed',
      },
    });
  }
}
