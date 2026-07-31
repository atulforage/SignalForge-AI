import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth/middleware';
import { prisma } from '@/lib/db/prisma';
import { processChatQuery } from '@/lib/services/chatService';

export async function POST(req: NextRequest) {
  const userPayload = getAuthenticatedUser(req);
  if (!userPayload) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { conversationId, query, documentId } = await req.json();

    if (!query) {
      return NextResponse.json({ error: 'Query text is required' }, { status: 400 });
    }

    let convId = conversationId;
    if (!convId) {
      const newConv = await prisma.chatConversation.create({
        data: {
          userId: userPayload.userId,
          title: query.slice(0, 35) + (query.length > 35 ? '...' : ''),
        },
      });
      convId = newConv.id;
    }

    const result = await processChatQuery(userPayload.userId, convId, query, documentId);

    return NextResponse.json({
      conversationId: convId,
      message: result.message,
      citations: result.citations,
      confidence: result.confidence,
      llmInfo: result.llmInfo,
    });
  } catch (error: any) {
    console.error('Chat API error:', error);
    return NextResponse.json({ error: error.message || 'Chat query failed' }, { status: 500 });
  }
}
