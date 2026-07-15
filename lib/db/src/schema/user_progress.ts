import { integer, pgTable, serial, text, timestamp, varchar } from 'drizzle-orm/pg-core';
import { usersTable } from './auth';

export const userProgressTable = pgTable('user_progress', {
  id: serial('id').primaryKey(),
  userId: varchar('user_id')
    .notNull()
    .references(() => usersTable.id, { onDelete: 'cascade' })
    .unique(),
  completedLessons: text('completed_lessons').array().default([]),
  xp: integer('xp').default(0),
  streak: integer('streak').default(0),
  lastStudiedDate: text('last_studied_date'),
  dailyXp: integer('daily_xp').default(0),
  dailyXpDate: text('daily_xp_date'),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
});

export type UpsertUserProgress = typeof userProgressTable.$inferInsert;
export type UserProgress = typeof userProgressTable.$inferSelect;
