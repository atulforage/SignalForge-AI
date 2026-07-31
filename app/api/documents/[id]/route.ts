import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth/middleware';
import { prisma } from '@/lib/db/prisma';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const userPayload = getAuthenticatedUser(req);
  if (!userPayload) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;

  const doc = await prisma.document.findFirst({
    where: {
      id,
      userId: userPayload.userId,
    },
    include: {
      chunks: {
        select: { id: true, chunkIndex: true, content: true, metadata: true },
        orderBy: { chunkIndex: 'asc' },
      },
      risks: true,
      opportunities: true,
    },
  });

  if (!doc) {
    return NextResponse.json({ error: 'Document not found' }, { status: 404 });
  }

  return NextResponse.json({ document: doc });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const userPayload = getAuthenticatedUser(req);
  if (!userPayload) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;

  const doc = await prisma.document.findFirst({
    where: { id, userId: userPayload.userId },
  });

  if (!doc) {
    return NextResponse.json({ error: 'Document not found' }, { status: 404 });
  }

  await prisma.document.delete({ where: { id } });

  await prisma.activityLog.create({
    data: {
      userId: userPayload.userId,
      action: 'FileDeleted',
      details: `Deleted document ${doc.filename}`,
      targetId: id,
      targetType: 'Document',
    },
  });

  return NextResponse.json({ message: 'Document deleted successfully' });
}
