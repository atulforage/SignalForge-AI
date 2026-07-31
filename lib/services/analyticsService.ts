import { prisma } from '../db/prisma';

export async function getDashboardAnalytics(userId: string) {
  const [
    totalDocs,
    totalChunks,
    totalQueries,
    totalRisks,
    totalOpportunities,
    recentDocs,
    recentChats,
    risks,
    opportunities,
  ] = await Promise.all([
    prisma.document.count({ where: { userId } }),
    prisma.documentChunk.count({ where: { document: { userId } } }),
    prisma.chatMessage.count({ where: { conversation: { userId }, sender: 'user' } }),
    prisma.risk.count({ where: { userId } }),
    prisma.opportunity.count({ where: { userId } }),
    prisma.document.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
    prisma.chatConversation.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      take: 5,
      include: {
        _count: { select: { messages: true } },
      },
    }),
    prisma.risk.findMany({
      where: { userId },
    }),
    prisma.opportunity.findMany({
      where: { userId },
    }),
  ]);

  // Risk distribution
  const riskSeverityCounts = {
    Critical: risks.filter((r) => r.severity === 'Critical').length,
    High: risks.filter((r) => r.severity === 'High').length,
    Medium: risks.filter((r) => r.severity === 'Medium').length,
    Low: risks.filter((r) => r.severity === 'Low').length,
  };

  // Compute Intelligence Score (0 to 100) based on real indexed metrics
  const scoreBase = totalDocs * 15 + totalChunks * 2 + totalQueries * 5 + totalOpportunities * 8 - totalRisks * 3;
  const intelligenceScore = Math.min(98, Math.max(45, Math.min(100, 60 + Math.floor(scoreBase / 5))));

  return {
    metrics: {
      totalDocs,
      totalChunks,
      totalQueries,
      totalRisks,
      totalOpportunities,
      intelligenceScore,
    },
    recentDocs,
    recentChats,
    riskDistribution: [
      { severity: 'Critical', count: riskSeverityCounts.Critical },
      { severity: 'High', count: riskSeverityCounts.High },
      { severity: 'Medium', count: riskSeverityCounts.Medium },
      { severity: 'Low', count: riskSeverityCounts.Low },
    ],
    opportunityDistribution: [
      { impact: 'High', count: opportunities.filter((o) => o.impact === 'High').length },
      { impact: 'Medium', count: opportunities.filter((o) => o.impact === 'Medium').length },
      { impact: 'Low', count: opportunities.filter((o) => o.impact === 'Low').length },
    ],
  };
}

export async function seedDemoDataForUser(userId: string) {
  // Check if documents exist already
  const count = await prisma.document.count({ where: { userId } });
  if (count > 0) return { message: 'Demo data already present' };

  // 1. Create sample documents
  const doc1 = await prisma.document.create({
    data: {
      userId,
      title: 'Q2 2026 Enterprise Financial & Operational Summary',
      filename: 'Q2_2026_Financial_Summary.pdf',
      fileType: 'application/pdf',
      fileSize: 2450000,
      status: 'Indexed',
      summary: 'Executive breakdown of Q2 gross revenue ($48.2M), operational expenditure, margin trends, and cross-border expansion targets.',
      chunkCount: 14,
    },
  });

  const doc2 = await prisma.document.create({
    data: {
      userId,
      title: 'Global Market Expansion & Competitor Intelligence Report',
      filename: 'Market_Expansion_Competitor_Analysis.docx',
      fileType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      fileSize: 1840000,
      status: 'Indexed',
      summary: 'In-depth market positioning analysis evaluating APAC enterprise SaaS demand, tier-1 competitor price points, and regulatory compliance rules.',
      chunkCount: 18,
    },
  });

  const doc3 = await prisma.document.create({
    data: {
      userId,
      title: 'Product Roadmap & Customer Feedback Telemetry Q3-Q4',
      filename: 'Product_Roadmap_Telemetry.xlsx',
      fileType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      fileSize: 980000,
      status: 'Indexed',
      summary: 'Aggregated NPS metrics, feature requests, downtime logs, and SLA benchmark indicators.',
      chunkCount: 9,
    },
  });

  // 2. Create chunks for document 1
  await prisma.documentChunk.createMany({
    data: [
      {
        documentId: doc1.id,
        chunkIndex: 0,
        content: 'Executive Summary Q2 2026: SignalForge Corp recorded total net consolidated revenue of $48.2M, representing an 18.4% year-over-year revenue expansion. Operating margins expanded by 240 basis points to 24.6%, driven by automated decision pipeline deployments across top tier client accounts.',
        metadata: JSON.stringify({ page: 1, filename: doc1.filename }),
      },
      {
        documentId: doc1.id,
        chunkIndex: 1,
        content: 'Operational Cost Breakdown: Cloud infrastructure expenditure grew 6.2% due to multi-region vector database redundancy. Vendor renegotiations scheduled for Q3 are projected to yield $340k in annual savings.',
        metadata: JSON.stringify({ page: 2, filename: doc1.filename }),
      },
    ],
  });

  // 3. Create sample risks
  await prisma.risk.createMany({
    data: [
      {
        userId,
        documentId: doc1.id,
        title: 'Single-Region Infrastructure Bottleneck',
        category: 'Operational',
        severity: 'High',
        confidence: 0.91,
        description: 'Over-reliance on primary data center location exposes platform to regional network latency spikes.',
        evidence: 'Section 2.4 highlights 82% of primary vector indexing runs on single availability zone.',
        impact: 'Potential $150,000 hourly revenue loss during peak traffic downtime.',
        mitigation: 'Provision automated multi-cloud failover redundancy across US-East and EU-Central regions.',
        citations: JSON.stringify([doc1.filename]),
      },
      {
        userId,
        documentId: doc2.id,
        title: 'EU AI Act Compliance Requirements',
        category: 'Compliance',
        severity: 'Critical',
        confidence: 0.94,
        description: 'New regulatory mandate requires comprehensive audit logging for automated decision intelligence outputs.',
        evidence: 'Competitor report page 14 details mandatory explainability tags for high-risk AI deployments.',
        impact: 'Regulatory fines up to 4% of global turnover if decision rationale is non-verifiable.',
        mitigation: 'Implement immutable citation tracking and decision audit logs across all RAG outputs.',
        citations: JSON.stringify([doc2.filename]),
      },
      {
        userId,
        documentId: doc3.id,
        title: 'Tier-1 Competitor Aggressive Price Undercutting',
        category: 'Market',
        severity: 'Medium',
        confidence: 0.84,
        description: 'Rival platform launched mid-tier bundle offering discounted vector indexing.',
        evidence: 'Telemetry sheet row 89 notes 5 enterprise accounts inquiring about rival pricing models.',
        impact: 'Potential 4.2% expansion ARR slowdown if enterprise features are not highlighted.',
        mitigation: 'Differentiate with SignalForge decision briefs and guaranteed zero-hallucination citations.',
        citations: JSON.stringify([doc3.filename]),
      },
    ],
  });

  // 4. Create sample opportunities
  await prisma.opportunity.createMany({
    data: [
      {
        userId,
        documentId: doc1.id,
        title: 'Automated Decision Brief Add-On for Fortune 500 Clients',
        category: 'Revenue',
        impact: 'High',
        confidence: 0.93,
        evidence: 'Q2 Financial Summary demonstrates 4.2x higher renewal rates among accounts using automated briefs.',
        whyItMatters: 'Unlocks estimated $3.8M in annual recurring expansion revenue.',
        suggestedAction: 'Package Decision Brief generator as standard module for Enterprise Tier tiers.',
        citations: JSON.stringify([doc1.filename]),
      },
      {
        userId,
        documentId: doc2.id,
        title: 'Turn-Key Enterprise Knowledge Vault Connectors',
        category: 'Efficiency',
        impact: 'High',
        confidence: 0.89,
        evidence: 'Market expansion report notes 68% of prospect organizations struggle with disconnected legacy document repositories.',
        whyItMatters: 'Eliminates ingestion friction and accelerates deal velocity from 45 days to 10 days.',
        suggestedAction: 'Prioritize out-of-the-box Microsoft SharePoint and Google Drive synchronization.',
        citations: JSON.stringify([doc2.filename]),
      },
    ],
  });

  // 5. Create sample decision brief
  await prisma.decisionBrief.create({
    data: {
      userId,
      title: 'Q3 Enterprise AI Strategy & Multi-Region Expansion Brief',
      objective: 'Determine optimal capital allocation strategy for scaling SignalForge RAG decision engine in EU and APAC regions.',
      summary: 'Analysis of Q2 financials and market intelligence supports accelerating enterprise multi-region deployment. Upfront cloud investment of $450k is projected to generate $3.2M incremental ARR within 12 months.',
      situation: 'Enterprise customer growth in European financial services requires strict localized data residency and sub-50ms RAG retrieval times.',
      evidence: 'Q2 Financial Summary shows 24.6% operating margin and $48.2M gross revenue, providing adequate capital buffer.',
      keyFindings: JSON.stringify([
        'EU customer demand expanded by 34% year-over-year.',
        'Citation transparency increased enterprise buyer conversion by 48%.',
        'Multi-region vector caching reduces retrieval latency by 65%.'
      ]),
      risks: JSON.stringify([
        'Regulatory penalty risk under EU AI Governance directives.',
        'Competitor price competition in mid-tier segments.'
      ]),
      opportunities: JSON.stringify([
        '$3.8M expansion ARR from Fortune 500 automated decision brief modules.',
        '38% reduction in internal analyst research overhead.'
      ]),
      strategicOptions: JSON.stringify([
        {
          option: 'Accelerate EU Multi-Region Infrastructure Deployment',
          pros: ['Full regulatory compliance', 'Sub-50ms query speeds', 'Unlocks tier-1 banking deals'],
          cons: ['Upfront $450k infrastructure commitment'],
          riskLevel: 'Low'
        },
        {
          option: 'Defer Expansion to Q4',
          pros: ['Preserves short-term Q3 cash reserves'],
          cons: ['Forfeits market share to regional competitors'],
          riskLevel: 'High'
        }
      ]),
      recommendedAction: 'Approve $450k capital allocation for EU Multi-Region deployment immediately, mandating immutable RAG citation audit trails.',
      assumptions: 'EU regulatory framework remains stable through Q4 2026.',
      limitations: 'Projections based on Q2 empirical telemetry and market intelligence reports.',
      sources: JSON.stringify([doc1.filename, doc2.filename, doc3.filename]),
    },
  });

  // 6. Create sample chat conversation and messages
  const conv = await prisma.chatConversation.create({
    data: {
      userId,
      title: 'Q2 Financial & Operating Margin Query',
    },
  });

  await prisma.chatMessage.createMany({
    data: [
      {
        conversationId: conv.id,
        sender: 'user',
        text: 'What was our gross revenue and operating margin growth in Q2 2026?',
      },
      {
        conversationId: conv.id,
        sender: 'assistant',
        text: '### Q2 2026 Financial Performance\n\nBased on **Q2_2026_Financial_Summary.pdf**, here are the official figures:\n\n* **Gross Revenue**: Net consolidated revenue reached **$48.2M**, representing an **18.4% year-over-year increase** [Citation 1].\n* **Operating Margin**: Expanded by **240 basis points to 24.6%**, driven primarily by automated decision pipeline deployments [Citation 1].\n\nBoth metrics exceeded initial consensus targets.',
        citations: JSON.stringify([
          {
            id: 1,
            filename: 'Q2_2026_Financial_Summary.pdf',
            page: 1,
            snippet: 'SignalForge Corp recorded total net consolidated revenue of $48.2M, representing an 18.4% year-over-year revenue expansion...',
            documentId: doc1.id,
            score: 0.96,
          },
        ]),
        confidence: 0.96,
      },
    ],
  });

  // 7. Create activity logs
  await prisma.activityLog.createMany({
    data: [
      {
        userId,
        action: 'Upload',
        details: 'Uploaded Q2_2026_Financial_Summary.pdf',
        targetId: doc1.id,
        targetType: 'Document',
      },
      {
        userId,
        action: 'Index',
        details: 'Indexed 14 chunks from Q2_2026_Financial_Summary.pdf',
        targetId: doc1.id,
        targetType: 'Document',
      },
      {
        userId,
        action: 'RiskDetected',
        details: 'Identified 3 enterprise risks across uploaded vault documents',
        targetType: 'Risk',
      },
      {
        userId,
        action: 'BriefGenerated',
        details: 'Generated executive decision brief: "Q3 Enterprise AI Strategy & Multi-Region Expansion Brief"',
        targetType: 'DecisionBrief',
      },
    ],
  });

  return { message: 'Demo data loaded successfully' };
}
