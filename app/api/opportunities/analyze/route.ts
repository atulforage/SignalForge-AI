import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth/middleware';
import { analyzeDocumentOpportunities } from '@/lib/services/opportunityService';

export async function POST(req: NextRequest) {
  const userPayload = getAuthenticatedUser(req);
  if (!userPayload) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { documentId } = await req.json().catch(() => ({}));
    const opportunities = await analyzeDocumentOpportunities(userPayload.userId, documentId);
    return NextResponse.json({ opportunities, count: opportunities.length });
  } catch (error: any) {
    console.error('Opportunity analysis error:', error);
    return NextResponse.json({ error: error.message || 'Opportunity analysis failed' }, { status: 500 });
  }
}
