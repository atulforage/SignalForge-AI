import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth/middleware';
import { prisma } from '@/lib/db/prisma';
import {
  Document as DocxDocument,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
} from 'docx';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userPayload = getAuthenticatedUser(req);

    if (!userPayload) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id } = await params;

    const brief = await prisma.decisionBrief.findFirst({
      where: {
        id,
        userId: userPayload.userId,
      },
    });

    if (!brief) {
      return NextResponse.json(
        { error: 'Decision Brief not found' },
        { status: 404 }
      );
    }

    const doc = new DocxDocument({
      sections: [
        {
          properties: {},
          children: [
            new Paragraph({
              text: brief.title,
              heading: HeadingLevel.HEADING_1,
            }),

            new Paragraph({
              children: [
                new TextRun({
                  text: `Objective: ${brief.objective}`,
                  bold: true,
                }),
              ],
            }),

            new Paragraph({
              text: '',
            }),

            new Paragraph({
              text: 'Executive Summary',
              heading: HeadingLevel.HEADING_2,
            }),

            new Paragraph({
              text: brief.summary,
            }),

            new Paragraph({
              text: '',
            }),

            new Paragraph({
              text: 'Situation Analysis',
              heading: HeadingLevel.HEADING_2,
            }),

            new Paragraph({
              text: brief.situation,
            }),

            new Paragraph({
              text: '',
            }),

            new Paragraph({
              text: 'Empirical Evidence',
              heading: HeadingLevel.HEADING_2,
            }),

            new Paragraph({
              text: brief.evidence,
            }),

            new Paragraph({
              text: '',
            }),

            new Paragraph({
              text: 'Recommended Strategic Action',
              heading: HeadingLevel.HEADING_2,
            }),

            new Paragraph({
              text: brief.recommendedAction,
            }),
          ],
        },
      ],
    });

    const buffer = await Packer.toBuffer(doc);

    const fileName =
      brief.title.replace(/[^a-z0-9]/gi, '_') + '.docx';

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        'Content-Type':
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': `attachment; filename="${fileName}"`,
      },
    });
  } catch (error) {
    console.error('DOCX export error:', error);

    return NextResponse.json(
      {
        error: 'Failed to export decision brief as DOCX',
      },
      {
        status: 500,
      }
    );
  }
}