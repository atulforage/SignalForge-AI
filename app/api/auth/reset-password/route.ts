import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { hashPassword } from '@/lib/auth/helpers';

export async function POST(req: NextRequest) {
  try {
    const { email, newPassword } = await req.json();

    if (!email || !newPassword) {
      return NextResponse.json(
        { error: 'Email and new password are required' },
        { status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters long' },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    const hashedPassword = await hashPassword(newPassword);

    await prisma.user.update({
      where: {
        email,
      },
      data: {
        passwordHash: hashedPassword,
      },
    });

    return NextResponse.json(
      {
        message: 'Password reset successfully',
      },
      {
        status: 200,
      }
    );
  } catch (error) {
    console.error('Reset password error:', error);

    return NextResponse.json(
      {
        error: 'Password reset failed',
      },
      {
        status: 500,
      }
    );
  }
}