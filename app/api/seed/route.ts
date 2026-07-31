import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth/middleware';
import { seedDemoDataForUser } from '@/lib/services/analyticsService';

export async function POST(req: NextRequest) {
  const userPayload = getAuthenticatedUser(req);
  if (!userPayload) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const result = await seedDemoDataForUser(userPayload.userId);
  return NextResponse.json(result);
}
