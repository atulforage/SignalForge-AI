import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth/middleware';
import { analyzeDocumentRisks } from '@/lib/services/riskService';

export async function POST(req: NextRequest) {
  const userPayload = getAuthenticatedUser(req);
  if (!userPayload) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { documentId } = await req.json().catch(() => ({}));
    const risks = await analyzeDocumentRisks(userPayload.userId, documentId);
    return NextResponse.json({ risks, count: risks.length });
  } catch (error: any) {
    console.error('Risk analysis error:', error);
    return NextResponse.json({ error: error.message || 'Risk analysis failed' }, { status: 500 });
  }
}
