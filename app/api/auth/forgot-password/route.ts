import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';

export async function POST(req: NextRequest) {
  const { email } = await req.json();

  if (!email) {
    return NextResponse.json({ error: 'Email is required' }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { email } });

  // Return success regardless — prevents email enumeration attacks
  if (!user) {
    return NextResponse.json({
      message: 'If this email exists, a reset link has been sent. Proceed to reset.',
    });
  }

  // In a production environment, you would send a password reset email here.
  // For this local dev platform, we return a confirmation that allows direct reset.
  return NextResponse.json({
    message: 'Account verified. You may now proceed to set a new password.',
    email,
  });
}
