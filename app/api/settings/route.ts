import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth/middleware';
import { prisma } from '@/lib/db/prisma';

export async function GET(req: NextRequest) {
  const userPayload = getAuthenticatedUser(req);
  if (!userPayload) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let settings = await prisma.userSettings.findUnique({
    where: { userId: userPayload.userId },
  });

  if (!settings) {
    settings = await prisma.userSettings.create({
      data: { userId: userPayload.userId },
    });
  }

  const aiKeyConfigured = Boolean(process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY);

  return NextResponse.json({
    settings,
    aiStatus: {
      provider: process.env.AI_PROVIDER || 'gemini',
      model: process.env.AI_MODEL || 'gemini-1.5-flash',
      isKeyConfigured: aiKeyConfigured,
      fallbackMode: !aiKeyConfigured,
    },
  });
}

export async function PATCH(req: NextRequest) {
  const userPayload = getAuthenticatedUser(req);
  if (!userPayload) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json();
  const { aiProvider, modelName, temperature, highContrast } = body;

  const settings = await prisma.userSettings.upsert({
    where: { userId: userPayload.userId },
    update: {
      ...(aiProvider ? { aiProvider } : {}),
      ...(modelName ? { modelName } : {}),
      ...(temperature !== undefined ? { temperature } : {}),
      ...(highContrast !== undefined ? { highContrast } : {}),
    },
    create: {
      userId: userPayload.userId,
      aiProvider: aiProvider || 'gemini',
      modelName: modelName || 'gemini-1.5-flash',
      temperature: temperature ?? 0.2,
      highContrast: highContrast ?? false,
    },
  });

  return NextResponse.json({ settings });
}
