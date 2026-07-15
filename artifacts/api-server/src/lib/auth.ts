import jwt from 'jsonwebtoken';
import type { AuthUser } from '@workspace/api-zod';
import { type Request } from 'express';

const JWT_SECRET = process.env.SESSION_SECRET ?? 'arabee-dev-secret';
const JWT_EXPIRY = '30d';

export interface JwtPayload {
  userId: string;
  email: string | null;
}

export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRY });
}

export function verifyToken(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JwtPayload;
  } catch {
    return null;
  }
}

export function getTokenFromRequest(req: Request): string | null {
  const authHeader = req.headers['authorization'];
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.slice(7);
  }
  return null;
}

export function userToAuthUser(user: {
  id: string;
  email: string | null | undefined;
  displayName: string | null | undefined;
  firstName: string | null | undefined;
  lastName: string | null | undefined;
  profileImageUrl: string | null | undefined;
  avatarEmoji: string | null | undefined;
}): AuthUser & { displayName: string | null; avatarEmoji: string | null } {
  return {
    id: user.id,
    email: user.email ?? null,
    firstName: user.displayName ?? user.firstName ?? null,
    lastName: user.lastName ?? null,
    profileImageUrl: user.profileImageUrl ?? null,
    displayName: user.displayName ?? null,
    avatarEmoji: user.avatarEmoji ?? '🐝',
  };
}
