import { NextRequest } from 'next/server';
import { verifyJWT } from './helpers';

export interface UserPayload {
  userId: string;
  email: string;
}

export function getAuthenticatedUser(req: NextRequest): UserPayload | null {
  // 1. Check Authorization header (Bearer token)
  const authHeader = req.headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    const user = verifyJWT(token);
    if (user) return user;
  }

  // 2. Check both possible cookie names for compatibility
  const cookieToken =
    req.cookies.get('sf_token')?.value ||
    req.cookies.get('sf_auth_token')?.value;

  if (cookieToken) {
    const user = verifyJWT(cookieToken);
    if (user) return user;
  }

  return null;
}
