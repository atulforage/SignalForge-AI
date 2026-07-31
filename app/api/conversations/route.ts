import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth/middleware';
import { prisma } from '@/lib/db/prisma';

export async function GET(req: NextRequest) {
  const userPayload = getAuthenticatedUser(req);
  if (!userPayload) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const conversations = await prisma.chatConversation.findMany({
    where: { userId: userPayload.userId },
    orderBy: { updatedAt: 'desc' },
    include: {
      _count: { select: { messages: true } },
    },
  });

  return NextResponse.json({ conversations });
}

export async function POST(req: NextRequest) {
  const userPayload = getAuthenticatedUser(req);
  if (!userPayload) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const conversation = await prisma.chatConversation.create({
    data: {
      userId: userPayload.userId,
      title: body.title || 'New Intelligence Query',
    },
  });

  return NextResponse.json({ conversation });
}
