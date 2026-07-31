import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { verifyJWT } from '@/lib/auth/helpers';

export async function requireAuth(req: NextRequest) {
  const token = req.cookies.get('sf_token')?.value;

  if (!token) {
    return null;
  }

  const payload = verifyJWT(token);

  if (!payload) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: {
      id: payload.userId,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  });

  return user;
}