import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth/middleware';
import { prisma } from '@/lib/db/prisma';
import { generateEmbedding } from '@/lib/ai/embeddings';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const userPayload = getAuthenticatedUser(req);
  if (!userPayload) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;

  const doc = await prisma.document.findFirst({
    where: { id, userId: userPayload.userId },
    include: { chunks: true },
  });

  if (!doc) {
    return NextResponse.json({ error: 'Document not found' }, { status: 404 });
  }

  await prisma.document.update({
    where: { id },
    data: { status: 'Embedding' },
  });

  for (const chunk of doc.chunks) {
    const vec = await generateEmbedding(chunk.content);
    await prisma.documentChunk.update({
      where: { id: chunk.id },
      data: { embedding: JSON.stringify(vec) },
    });
  }

  await prisma.document.update({
    where: { id },
    data: { status: 'Indexed', errorMessage: null },
  });

  await prisma.activityLog.create({
    data: {
      userId: userPayload.userId,
      action: 'Index',
      details: `Re-indexed vector embeddings for ${doc.filename}`,
      targetId: id,
      targetType: 'Document',
    },
  });

  return NextResponse.json({ message: 'Document re-indexed successfully' });
}
