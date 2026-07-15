import type { AuthUser } from '@workspace/api-zod';
import { type NextFunction, type Request, type Response } from 'express';
import { db, usersTable } from '@workspace/db';
import { eq } from 'drizzle-orm';
import { getTokenFromRequest, verifyToken } from '../lib/auth';

declare global {
  namespace Express {
    interface User extends AuthUser {
      displayName: string | null;
      avatarEmoji: string | null;
    }

    interface Request {
      isAuthenticated(): this is AuthedRequest;
      user?: User | undefined;
    }

    export interface AuthedRequest {
      user: User;
    }
  }
}

export async function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  req.isAuthenticated = function (this: Request) {
    return this.user != null;
  } as Request['isAuthenticated'];

  const token = getTokenFromRequest(req);
  if (!token) {
    next();
    return;
  }

  const payload = verifyToken(token);
  if (!payload?.userId) {
    next();
    return;
  }

  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, payload.userId));

  if (!user) {
    next();
    return;
  }

  req.user = {
    id: user.id,
    email: user.email ?? null,
    firstName: user.displayName ?? user.firstName ?? null,
    lastName: user.lastName ?? null,
    profileImageUrl: user.profileImageUrl ?? null,
    displayName: user.displayName ?? null,
    avatarEmoji: user.avatarEmoji ?? '🐝',
  };
  next();
}
