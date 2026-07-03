import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-jwt-secret-key-123456';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'fallback-jwt-refresh-secret-key-789012';

export interface TokenPayload {
  userId: string;
  email: string;
  role: 'user' | 'admin';
}

export function signAccessToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' });
}

export function signRefreshToken(payload: { userId: string }): string {
  return jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: '7d' });
}

export function verifyAccessToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
  } catch (error) {
    return null;
  }
}

export function verifyRefreshToken(token: string): { userId: string } | null {
  try {
    return jwt.verify(token, JWT_REFRESH_SECRET) as { userId: string };
  } catch (error) {
    return null;
  }
}

export async function getAuthenticatedUser(req: Request): Promise<TokenPayload | null> {
  // 1. Check Authorization header
  const authHeader = req.headers.get('Authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    const decoded = verifyAccessToken(token);
    if (decoded) return decoded;
  }

  // 2. Fallback: Check cookies
  try {
    const cookieStore = cookies();
    const cookieToken = cookieStore.get('accessToken')?.value;
    if (cookieToken) {
      const decoded = verifyAccessToken(cookieToken);
      if (decoded) return decoded;
    }
  } catch (cookieError) {
    // Next.js might complain in some contexts, fail silently
  }

  return null;
}
