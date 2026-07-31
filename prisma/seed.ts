/**
 * SignalForge AI — Prisma Database Seed Script
 * Runs with: npm run db:seed
 * Creates a default demo admin user with pre-populated vault data
 */
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding SignalForge AI database...');

  // Create demo admin user
  const hashedPassword = await bcrypt.hash('signalforge2026', 12);
  const user = await prisma.user.upsert({
    where: { email: 'demo@signalforge.ai' },
    update: {},
    create: {
      email: 'demo@signalforge.ai',
      name: 'Alex Vance',
      passwordHash: hashedPassword,
      role: 'Chief Strategy Officer',
    },
  });

  console.log(`✅ Demo user created: ${user.email}`);
  console.log(`   Name: ${user.name}`);
  console.log(`   Password: signalforge2026`);

  // Check if demo data already exists
  const docCount = await prisma.document.count({ where: { userId: user.id } });
  if (docCount > 0) {
    console.log('ℹ️  Demo data already exists, skipping seed.');
    return;
  }

  // Create demo documents
  const doc1 = await prisma.document.create({
    data: {
      userId: user.id,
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
      userId: user.id,
      title: 'Global Market Expansion & Competitor Intelligence Report',
      filename: 'Market_Expansion_Competitor_Analysis.docx',
      fileType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      fileSize: 1840000,
      status: 'Indexed',
      summary: 'In-depth market positioning analysis evaluating APAC enterprise SaaS demand, tier-1 competitor price points, and regulatory compliance rules.',
      chunkCount: 18,
    },
  });

  // Create chunks
  await prisma.documentChunk.createMany({
    data: [
      {
        documentId: doc1.id,
        chunkIndex: 0,
        content: 'Executive Summary Q2 2026: SignalForge Corp recorded total net consolidated revenue of $48.2M, representing an 18.4% year-over-year revenue expansion. Operating margins expanded by 240 basis points to 24.6%.',
        metadata: JSON.stringify({ page: 1, filename: doc1.filename }),
      },
      {
        documentId: doc1.id,
        chunkIndex: 1,
        content: 'Operational Cost Breakdown: Cloud infrastructure expenditure grew 6.2% due to multi-region vector database redundancy. Vendor renegotiations scheduled for Q3 are projected to yield $340k in annual savings.',
        metadata: JSON.stringify({ page: 2, filename: doc1.filename }),
      },
      {
        documentId: doc2.id,
        chunkIndex: 0,
        content: 'APAC Market Intelligence: Enterprise SaaS adoption in Southeast Asia grew 28.3% year-over-year. Singapore, Japan and Australia represent the highest value expansion targets for Q3.',
        metadata: JSON.stringify({ page: 1, filename: doc2.filename }),
      },
    ],
  });

  // Create risks
  await prisma.risk.createMany({
    data: [
      {
        userId: user.id,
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
        userId: user.id,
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
    ],
  });

  // Create opportunities
  await prisma.opportunity.createMany({
    data: [
      {
        userId: user.id,
        documentId: doc1.id,
        title: 'Automated Decision Brief Add-On for Fortune 500 Clients',
        category: 'Revenue',
        impact: 'High',
        confidence: 0.93,
        evidence: 'Q2 Financial Summary demonstrates 4.2x higher renewal rates among accounts using automated briefs.',
        whyItMatters: 'Unlocks estimated $3.8M in annual recurring expansion revenue.',
        suggestedAction: 'Package Decision Brief generator as standard module for Enterprise Tier.',
        citations: JSON.stringify([doc1.filename]),
      },
    ],
  });

  // Create activity logs
  await prisma.activityLog.createMany({
    data: [
      {
        userId: user.id,
        action: 'Upload',
        details: 'Uploaded Q2_2026_Financial_Summary.pdf',
        targetId: doc1.id,
        targetType: 'Document',
      },
      {
        userId: user.id,
        action: 'Index',
        details: 'Indexed 14 semantic chunks from Q2_2026_Financial_Summary.pdf',
        targetId: doc1.id,
        targetType: 'Document',
      },
      {
        userId: user.id,
        action: 'RiskDetected',
        details: 'Identified 2 enterprise risks: Compliance & Operational',
        targetType: 'Risk',
      },
    ],
  });

  console.log('✅ Demo data seeded successfully!');
  console.log('');
  console.log('🚀 Launch the platform: npm run dev');
  console.log('   Navigate to: http://localhost:3000');
  console.log('   Login: demo@signalforge.ai / signalforge2026');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
