import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth/middleware';
import { generateDecisionBrief } from '@/lib/services/briefService';

export async function POST(req: NextRequest) {
  const userPayload = getAuthenticatedUser(req);
  if (!userPayload) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { title, objective, documentIds, riskIds, opportunityIds } = body;

    if (!objective) {
      return NextResponse.json({ error: 'Decision objective is required' }, { status: 400 });
    }

    const brief = await generateDecisionBrief(userPayload.userId, {
      title,
      objective,
      documentIds,
      riskIds,
      opportunityIds,
    });

    return NextResponse.json({ brief });
  } catch (error: any) {
    console.error('Brief generation error:', error);
    return NextResponse.json({ error: error.message || 'Decision brief generation failed' }, { status: 500 });
  }
}
