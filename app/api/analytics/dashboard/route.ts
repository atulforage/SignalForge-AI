import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth/middleware';
import { getDashboardAnalytics } from '@/lib/services/analyticsService';

export async function GET(req: NextRequest) {
  const userPayload = getAuthenticatedUser(req);
  if (!userPayload) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const analytics = await getDashboardAnalytics(userPayload.userId);
  return NextResponse.json(analytics);
}
