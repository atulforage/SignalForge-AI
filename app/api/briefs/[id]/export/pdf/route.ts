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
    return NextResponse.json({ error: 'Decision brief not found' }, { status: 404 });
  }

  // Construct readable HTML formatted document for print / PDF download
  const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${brief.title}</title>
  <style>
    body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; margin: 40px; color: #0F172A; line-height: 1.6; }
    h1 { color: #06B6D4; border-bottom: 2px solid #06B6D4; padding-bottom: 10px; }
    h2 { color: #1E293B; margin-top: 24px; border-bottom: 1px solid #E2E8F0; padding-bottom: 4px; }
    .meta { font-size: 0.9em; color: #64748B; margin-bottom: 20px; }
    .box { background: #F8FAFC; border-left: 4px solid #06B6D4; padding: 12px 16px; margin: 16px 0; }
    ul { padding-left: 20px; }
    .badge { background: #E0F2FE; color: #0369A1; padding: 2px 8px; border-radius: 4px; font-size: 0.8em; font-weight: bold; }
  </style>
</head>
<body>
  <h1>${brief.title}</h1>
  <div class="meta">
    <span>Date: ${new Date(brief.createdAt).toLocaleDateString()}</span> | 
    <span>Status: Approved Enterprise Brief</span> | 
    <span class="badge">Grounded RAG Intelligence</span>
  </div>

  <div class="box">
    <strong>Objective:</strong> ${brief.objective}
  </div>

  <h2>Executive Summary</h2>
  <p>${brief.summary}</p>

  <h2>Situation Analysis</h2>
  <p>${brief.situation}</p>

  <h2>Empirical Evidence Synthesis</h2>
  <p>${brief.evidence}</p>

  <h2>Recommended Strategic Action</h2>
  <div class="box" style="border-left-color: #10B981; background: #F0FDF4;">
    <strong>Primary Action:</strong> ${brief.recommendedAction}
  </div>

  <h2>Assumptions & Constraints</h2>
  <p><strong>Assumptions:</strong> ${brief.assumptions}</p>
  <p><strong>Limitations:</strong> ${brief.limitations}</p>

  <script>window.print();</script>
</body>
</html>
`;

  return new NextResponse(htmlContent, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Disposition': `inline; filename="${brief.title.replace(/[^a-z0-9]/gi, '_')}.html"`,
    },
  });
}
