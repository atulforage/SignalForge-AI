import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth/middleware';
import { prisma } from '@/lib/db/prisma';

export async function GET(req: NextRequest) {
  const userPayload = getAuthenticatedUser(req);
  if (!userPayload) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const briefs = await prisma.decisionBrief.findMany({
    where: { userId: userPayload.userId },
    orderBy: { updatedAt: 'desc' },
  });

  return NextResponse.json({ briefs });
}
