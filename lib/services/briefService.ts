import { prisma } from '@/lib/db/prisma';
import { generateLLMResponse } from '@/lib/ai/llmClient';
import { SYSTEM_PROMPTS } from '@/lib/ai/prompts';

interface DecisionBriefData {
  summary: string;
  situation: string;
  evidence: string;
  keyFindings: string[];
  risks: string[];
  opportunities: string[];
  strategicOptions: string[];
  recommendedAction: string;
  assumptions: string;
  limitations: string;
  sources: string[];
}

export async function generateDecisionBrief(
  userId: string,
  params: {
    title?: string;
    objective: string;
    documentIds?: string[];
    riskIds?: string[];
    opportunityIds?: string[];
  }
) {
  const chunks = await prisma.documentChunk.findMany({
    where: {
      document: {
        userId,
        ...(params.documentIds && params.documentIds.length > 0
          ? {
              id: {
                in: params.documentIds,
              },
            }
          : {}),
      },
    },
    orderBy: {
      chunkIndex: 'asc',
    },
    take: 30,
    include: {
      document: {
        select: {
          filename: true,
          title: true,
        },
      },
    },
  });

  const selectedRisks =
    params.riskIds && params.riskIds.length > 0
      ? await prisma.risk.findMany({
          where: {
            id: {
              in: params.riskIds,
            },
            userId,
          },
        })
      : await prisma.risk.findMany({
          where: {
            userId,
          },
          take: 5,
        });

  const selectedOpportunities =
    params.opportunityIds && params.opportunityIds.length > 0
      ? await prisma.opportunity.findMany({
          where: {
            id: {
              in: params.opportunityIds,
            },
            userId,
          },
        })
      : await prisma.opportunity.findMany({
          where: {
            userId,
          },
          take: 5,
        });

  const evidencePassage = chunks
    .slice(0, 20)
    .map(
      (chunk, index) =>
        `[${index + 1}] (${chunk.document.filename}): ${chunk.content.slice(
          0,
          300
        )}`
    )
    .join('\n');

  const riskSummary = selectedRisks
    .map(
      (risk) =>
        `- [${risk.severity}] ${risk.title}: ${risk.description}`
    )
    .join('\n');

  const opportunitySummary = selectedOpportunities
    .map(
      (opportunity) =>
        `- [${opportunity.impact}] ${opportunity.title}: ${opportunity.whyItMatters}`
    )
    .join('\n');

  const sourceFiles = Array.from(
    new Set(chunks.map((chunk) => chunk.document.filename))
  );

  const systemPrompt = SYSTEM_PROMPTS.DECISION_BRIEF_GENERATOR;

  const userPrompt = `
DECISION OBJECTIVE:
${params.objective}

EVIDENCE PASSAGES FROM DOCUMENT VAULT:
${evidencePassage || 'No documents uploaded yet.'}

DETECTED RISKS:
${riskSummary || 'No risks detected yet.'}

IDENTIFIED OPPORTUNITIES:
${opportunitySummary || 'No opportunities identified yet.'}

Produce a structured executive decision brief as a valid JSON object with these exact fields:

{
  "summary": "3-4 sentence executive summary",
  "situation": "Current state analysis based on evidence",
  "evidence": "Key quotes and data points from documents",
  "keyFindings": [
    "Finding 1",
    "Finding 2",
    "Finding 3"
  ],
  "risks": [
    "Risk 1",
    "Risk 2"
  ],
  "opportunities": [
    "Opportunity 1",
    "Opportunity 2"
  ],
  "strategicOptions": [
    "Strategic option 1",
    "Strategic option 2",
    "Strategic option 3"
  ],
  "recommendedAction": "Specific primary strategic action to take",
  "assumptions": "Key assumptions made in this analysis",
  "limitations": "Limitations and knowledge gaps",
  "sources": [
    "Source filename 1",
    "Source filename 2"
  ]
}

Return ONLY valid JSON.
Do not add markdown.
Do not add explanations outside the JSON object.
`;

  let briefData: DecisionBriefData | null = null;

  try {
    const rawResponse = await generateLLMResponse(
      systemPrompt,
      userPrompt
    );

    const jsonMatch = rawResponse.match(/\{[\s\S]*\}/);

    if (jsonMatch) {
      const parsedData = JSON.parse(jsonMatch[0]);

      briefData = {
        summary:
          typeof parsedData.summary === 'string'
            ? parsedData.summary
            : '',

        situation:
          typeof parsedData.situation === 'string'
            ? parsedData.situation
            : '',

        evidence:
          typeof parsedData.evidence === 'string'
            ? parsedData.evidence
            : '',

        keyFindings: Array.isArray(parsedData.keyFindings)
          ? parsedData.keyFindings.map(String)
          : [],

        risks: Array.isArray(parsedData.risks)
          ? parsedData.risks.map(String)
          : [],

        opportunities: Array.isArray(parsedData.opportunities)
          ? parsedData.opportunities.map(String)
          : [],

        strategicOptions: Array.isArray(
          parsedData.strategicOptions
        )
          ? parsedData.strategicOptions.map(String)
          : [],

        recommendedAction:
          typeof parsedData.recommendedAction === 'string'
            ? parsedData.recommendedAction
            : '',

        assumptions:
          typeof parsedData.assumptions === 'string'
            ? parsedData.assumptions
            : '',

        limitations:
          typeof parsedData.limitations === 'string'
            ? parsedData.limitations
            : '',

        sources: Array.isArray(parsedData.sources)
          ? parsedData.sources.map(String)
          : sourceFiles,
      };
    }
  } catch (error) {
    console.error(
      'Decision brief LLM generation failed:',
      error
    );

    briefData = null;
  }

  if (!briefData) {
    briefData = {
      summary:
        `Executive analysis for "${params.objective}". ` +
        `The analysis uses ${chunks.length} indexed knowledge chunks ` +
        `and considers ${selectedRisks.length} active risks and ` +
        `${selectedOpportunities.length} identified opportunities.`,

      situation:
        `The current operational context requires strategic evaluation ` +
        `of "${params.objective}" using the available enterprise ` +
        `documents, risk signals, and opportunity intelligence.`,

      evidence:
        evidencePassage.slice(0, 3000) ||
        'No indexed document evidence is currently available. ' +
          'Upload and index documents to generate evidence-backed analysis.',

      keyFindings: [
        `${chunks.length} knowledge chunks were available for analysis.`,
        `${selectedRisks.length} active risk signals were considered.`,
        `${selectedOpportunities.length} opportunity signals were considered.`,
      ],

      risks: selectedRisks.length
        ? selectedRisks.map(
            (risk) =>
              `[${risk.severity}] ${risk.title}: ${risk.description}`
          )
        : [
            'No risk records are currently available. Run risk analysis after uploading documents.',
          ],

      opportunities: selectedOpportunities.length
        ? selectedOpportunities.map(
            (opportunity) =>
              `[${opportunity.impact}] ${opportunity.title}: ${opportunity.whyItMatters}`
          )
        : [
            'No opportunity records are currently available. Run opportunity analysis after uploading documents.',
          ],

      strategicOptions: [
        'Maintain the current approach and monitor measurable KPIs.',
        'Run a focused pilot using the highest-confidence evidence.',
        'Adopt the recommended action with executive oversight and periodic review.',
      ],

      recommendedAction:
        'Conduct a comprehensive evidence review, establish measurable KPIs, and execute a controlled strategic pilot with executive oversight.',

      assumptions:
        'The available documents, risks, and opportunities represent the latest relevant enterprise intelligence.',

      limitations:
        'The analysis is limited by the completeness, quality, and recency of the uploaded documents. Stakeholder validation is recommended.',

      sources: sourceFiles,
    };
  }

  const brief = await prisma.decisionBrief.create({
    data: {
      userId,

      title:
        params.title ||
        `Decision Brief: ${params.objective.slice(0, 60)}`,

      objective: params.objective,

      summary: briefData.summary,

      situation: briefData.situation,

      evidence: briefData.evidence,

      keyFindings: JSON.stringify(
        briefData.keyFindings
      ),

      risks: JSON.stringify(
        briefData.risks
      ),

      opportunities: JSON.stringify(
        briefData.opportunities
      ),

      strategicOptions: JSON.stringify(
        briefData.strategicOptions
      ),

      recommendedAction:
        briefData.recommendedAction,

      assumptions:
        briefData.assumptions,

      limitations:
        briefData.limitations,

      sources: JSON.stringify(
        briefData.sources
      ),
    },
  });

  await prisma.activityLog.create({
    data: {
      userId,

      action: 'BriefGenerated',

      details:
        `Decision Brief generated: "${brief.title}"`,

      targetType: 'DecisionBrief',

      targetId: brief.id,
    },
  });

  return brief;
}