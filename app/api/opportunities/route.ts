import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth/middleware';
import { prisma } from '@/lib/db/prisma';

export async function GET(req: NextRequest) {
  const userPayload = getAuthenticatedUser(req);
  if (!userPayload) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category');
  const impact = searchParams.get('impact');

  const opportunities = await prisma.opportunity.findMany({
    where: {
      userId: userPayload.userId,
      ...(category && category !== 'all' ? { category } : {}),
      ...(impact && impact !== 'all' ? { impact } : {}),
    },
    orderBy: { createdAt: 'desc' },
    include: {
      document: {
        select: { filename: true, title: true },
      },
    },
  });

  return NextResponse.json({ opportunities });
}
