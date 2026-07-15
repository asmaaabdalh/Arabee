import { db, userProgressTable } from '@workspace/db';
import { eq } from 'drizzle-orm';
import { Router, type IRouter, type Request, type Response } from 'express';

const router: IRouter = Router();

router.get('/progress', async (req: Request, res: Response) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const userId = req.user.id;
  const [row] = await db
    .select()
    .from(userProgressTable)
    .where(eq(userProgressTable.userId, userId));

  if (!row) {
    res.json({ progress: null });
    return;
  }

  res.json({
    progress: {
      completedLessons: row.completedLessons ?? [],
      xp: row.xp ?? 0,
      streak: row.streak ?? 0,
      lastStudiedDate: row.lastStudiedDate ?? null,
      dailyXp: row.dailyXp ?? 0,
      dailyXpDate: row.dailyXpDate ?? null,
    },
  });
});

router.put('/progress', async (req: Request, res: Response) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const userId = req.user.id;
  const {
    completedLessons,
    xp,
    streak,
    lastStudiedDate,
    dailyXp,
    dailyXpDate,
  } = req.body;

  const [row] = await db
    .insert(userProgressTable)
    .values({
      userId,
      completedLessons: completedLessons ?? [],
      xp: xp ?? 0,
      streak: streak ?? 0,
      lastStudiedDate: lastStudiedDate ?? null,
      dailyXp: dailyXp ?? 0,
      dailyXpDate: dailyXpDate ?? null,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: userProgressTable.userId,
      set: {
        completedLessons: completedLessons ?? [],
        xp: xp ?? 0,
        streak: streak ?? 0,
        lastStudiedDate: lastStudiedDate ?? null,
        dailyXp: dailyXp ?? 0,
        dailyXpDate: dailyXpDate ?? null,
        updatedAt: new Date(),
      },
    })
    .returning();

  res.json({
    progress: {
      completedLessons: row.completedLessons ?? [],
      xp: row.xp ?? 0,
      streak: row.streak ?? 0,
      lastStudiedDate: row.lastStudiedDate ?? null,
      dailyXp: row.dailyXp ?? 0,
      dailyXpDate: row.dailyXpDate ?? null,
    },
  });
});

export default router;
