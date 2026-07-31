import { prisma } from '../db/prisma';
import { retrieveGroundedContext } from '../rag/retriever';
import { buildCitations } from '../rag/citationBuilder';
import { generateLLMCompletion } from '../ai/llm';

export async function processChatQuery(
  userId: string,
  conversationId: string,
  userMessageText: string,
  documentIdFilter?: string
) {
  // 1. Save user message to database
  await prisma.chatMessage.create({
    data: {
      conversationId,
      sender: 'user',
      text: userMessageText,
    },
  });

  // 2. Retrieve grounded vector context
  const retrieved = await retrieveGroundedContext(userId, userMessageText, 5, documentIdFilter);
  const citations = buildCitations(retrieved.chunks);

  // 3. Construct prompt
  const prompt = `
USER QUERY: ${userMessageText}

RETRIEVED DOCUMENT EVIDENCE:
${retrieved.formattedContext || 'No matching document chunks found in database.'}

Synthesize a precise, evidence-grounded response answering the query. Include inline citations like [Citation 1] where appropriate.
`;

  // 4. Generate LLM completion
  const llmResult = await generateLLMCompletion(prompt);

  // Calculate confidence score (higher if chunks were retrieved)
  const topScore = retrieved.chunks[0]?.score || 0.65;
  const confidence = retrieved.chunks.length > 0 ? Math.min(0.98, topScore + 0.15) : 0.45;

  // 5. Save assistant message
  const assistantMsg = await prisma.chatMessage.create({
    data: {
      conversationId,
      sender: 'assistant',
      text: llmResult.text,
      citations: JSON.stringify(citations),
      confidence,
    },
  });

  // 6. Update conversation title if default
  const conv = await prisma.chatConversation.findUnique({ where: { id: conversationId } });
  if (conv && (conv.title === 'New Intelligence Query' || conv.title === 'New Conversation')) {
    const titleSnippet = userMessageText.slice(0, 35) + (userMessageText.length > 35 ? '...' : '');
    await prisma.chatConversation.update({
      where: { id: conversationId },
      data: { title: titleSnippet },
    });
  }

  // 7. Log Activity
  await prisma.activityLog.create({
    data: {
      userId,
      action: 'ChatQuery',
      details: `Executed intelligence query: "${userMessageText.slice(0, 50)}..."`,
      targetId: conversationId,
      targetType: 'ChatConversation',
    },
  });

  return {
    message: assistantMsg,
    citations,
    confidence,
    llmInfo: {
      provider: llmResult.provider,
      model: llmResult.model,
      isFallback: llmResult.isFallback,
    },
  };
}
