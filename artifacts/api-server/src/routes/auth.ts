import { GetCurrentAuthUserResponse } from '@workspace/api-zod';
import { db, usersTable } from '@workspace/db';
import { eq } from 'drizzle-orm';
import { Router, type IRouter, type Request, type Response } from 'express';
import bcrypt from 'bcryptjs';
import { signToken, userToAuthUser } from '../lib/auth';

const router: IRouter = Router();

// GET /api/auth/user — return current user from JWT
router.get('/auth/user', (req: Request, res: Response) => {
  res.json(
    GetCurrentAuthUserResponse.parse({
      user: req.isAuthenticated() ? {
        id: req.user.id,
        email: req.user.email,
        firstName: req.user.firstName,
        lastName: req.user.lastName,
        profileImageUrl: req.user.profileImageUrl,
      } : null,
    }),
  );
});

// Extended user info including display name and avatar
router.get('/auth/me', (req: Request, res: Response) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  res.json({ user: req.user });
});

// POST /api/auth/signup
router.post('/auth/signup', async (req: Request, res: Response) => {
  const { email, password, displayName } = req.body;

  if (!email || !password || typeof email !== 'string' || typeof password !== 'string') {
    res.status(400).json({ error: 'Email and password are required' });
    return;
  }
  if (password.length < 6) {
    res.status(400).json({ error: 'Password must be at least 6 characters' });
    return;
  }

  const emailLower = email.toLowerCase().trim();

  // Check if email already exists
  const [existing] = await db
    .select({ id: usersTable.id })
    .from(usersTable)
    .where(eq(usersTable.email, emailLower));

  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists' });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const name = typeof displayName === 'string' && displayName.trim()
    ? displayName.trim()
    : emailLower.split('@')[0];

  const [user] = await db
    .insert(usersTable)
    .values({
      email: emailLower,
      passwordHash,
      displayName: name,
      avatarEmoji: '🐝',
    })
    .returning();

  const token = signToken({ userId: user.id, email: user.email ?? null });
  res.json({ token, user: userToAuthUser(user) });
});

// POST /api/auth/signin
router.post('/auth/signin', async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password || typeof email !== 'string' || typeof password !== 'string') {
    res.status(400).json({ error: 'Email and password are required' });
    return;
  }

  const emailLower = email.toLowerCase().trim();

  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, emailLower));

  if (!user || !user.passwordHash) {
    res.status(401).json({ error: 'Invalid email or password' });
    return;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ error: 'Invalid email or password' });
    return;
  }

  const token = signToken({ userId: user.id, email: user.email ?? null });
  res.json({ token, user: userToAuthUser(user) });
});

// PUT /api/auth/profile — update display name / avatar emoji
router.put('/auth/profile', async (req: Request, res: Response) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const { displayName, avatarEmoji } = req.body;
  const updates: Record<string, unknown> = { updatedAt: new Date() };

  if (typeof displayName === 'string' && displayName.trim()) {
    updates.displayName = displayName.trim();
  }
  if (typeof avatarEmoji === 'string' && avatarEmoji.length > 0) {
    updates.avatarEmoji = avatarEmoji;
  }

  const [updated] = await db
    .update(usersTable)
    .set(updates)
    .where(eq(usersTable.id, req.user.id))
    .returning();

  res.json({ user: userToAuthUser(updated) });
});

export default router;
