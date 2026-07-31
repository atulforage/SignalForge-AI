import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth/requireAuth';
import { prisma } from '@/lib/db/prisma';

export async function GET(req: NextRequest) {
  try {
    // Verify the sf_token HTTP-only cookie
    const user = await requireAuth(req);

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized. Please log in again.' },
        { status: 401 }
      );
    }

    // Read filters from the URL
    const { searchParams } = new URL(req.url);

    const search = searchParams.get('search')?.trim();
    const fileType = searchParams.get('type');
    const status = searchParams.get('status');

    // Fetch only documents belonging to the logged-in user
    const documents = await prisma.document.findMany({
      where: {
        userId: user.id,

        ...(search
          ? {
              title: {
                contains: search,
              },
            }
          : {}),

        ...(fileType && fileType !== 'all'
          ? {
              fileType: {
                contains: fileType,
              },
            }
          : {}),

        ...(status && status !== 'all'
          ? {
              status,
            }
          : {}),
      },

      orderBy: {
        createdAt: 'desc',
      },

      include: {
        _count: {
          select: {
            chunks: true,
            risks: true,
            opportunities: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      documents,
    });
  } catch (error) {
    console.error('Documents GET API error:', error);

    return NextResponse.json(
      {
        error: 'Failed to fetch documents',
      },
      {
        status: 500,
      }
    );
  }
}