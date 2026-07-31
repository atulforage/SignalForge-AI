import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth/middleware';
import { prisma } from '@/lib/db/prisma';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const userPayload = getAuthenticatedUser(req);
  if (!userPayload) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;

  const brief = await prisma.decisionBrief.findFirst({
    where: { id, userId: userPayload.userId },
  });

  if (!brief) {
    return NextResponse.json({ error: 'Decision Brief not found' }, { status: 404 });
  }

  return NextResponse.json({ brief });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const userPayload = getAuthenticatedUser(req);
  if (!userPayload) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json();

  const brief = await prisma.decisionBrief.updateMany({
    where: { id, userId: userPayload.userId },
    data: {
      title: body.title,
      summary: body.summary,
      situation: body.situation,
      recommendedAction: body.recommendedAction,
    },
  });

  return NextResponse.json({ brief });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const userPayload = getAuthenticatedUser(req);
  if (!userPayload) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;

  await prisma.decisionBrief.deleteMany({
    where: { id, userId: userPayload.userId },
  });

  return NextResponse.json({ message: 'Decision Brief deleted' });
}
