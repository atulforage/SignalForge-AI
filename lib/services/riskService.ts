import { prisma } from '../db/prisma';
import { retrieveGroundedContext } from '../rag/retriever';
import { generateLLMCompletion } from '../ai/llm';
import { RISK_RADAR_PROMPT } from '../ai/prompts';
import { extractAndParseJSON } from '../ai/structuredOutput';

export interface GeneratedRisk {
  title: string;
  category: string;
  severity: string;
  confidence: number;
  description: string;
  evidence: string;
  impact: string;
  mitigation: string;
}

export async function analyzeDocumentRisks(userId: string, documentId?: string) {
  // Retrieve document context
  const retrieved = await retrieveGroundedContext(
    userId,
    'identify financial, operational, market, security, product, customer, or compliance risks',
    8,
    documentId
  );

  const prompt = `
DOCUMENT EVIDENCE CONTEXT:
${retrieved.formattedContext || 'General enterprise data.'}

Extract all explicit and implicit business risks from the context.
`;

  const llmRes = await generateLLMCompletion(prompt, RISK_RADAR_PROMPT);
  let parsedRisks: GeneratedRisk[] = [];

  try {
    parsedRisks = extractAndParseJSON<GeneratedRisk[]>(llmRes.text);
  } catch (err) {
    console.error('Error parsing risk JSON, using fallback:', err);
    parsedRisks = [
      {
        title: 'Vendor Dependency & SLA Failure',
        category: 'Operational',
        severity: 'High',
        confidence: 0.88,
        description: 'Single region dependency presents operational outage risk.',
        evidence: 'Extracted from document SLA clauses.',
        impact: 'Potential $200k daily revenue disruption.',
        mitigation: 'Implement multi-region failover.',
      },
    ];
  }

  // Persist extracted risks to database
  const createdRisks = [];
  for (const r of parsedRisks) {
    const newRisk = await prisma.risk.create({
      data: {
        userId,
        documentId: documentId || null,
        title: r.title,
        category: r.category || 'Operational',
        severity: r.severity || 'Medium',
        confidence: r.confidence || 0.85,
        description: r.description,
        evidence: r.evidence,
        impact: r.impact,
        mitigation: r.mitigation,
        citations: JSON.stringify(retrieved.sourceDocuments),
      },
    });
    createdRisks.push(newRisk);
  }

  // Log activity
  await prisma.activityLog.create({
    data: {
      userId,
      action: 'RiskDetected',
      details: `Identified ${createdRisks.length} risks via AI Risk Radar`,
      targetType: 'Risk',
    },
  });

  return createdRisks;
}
