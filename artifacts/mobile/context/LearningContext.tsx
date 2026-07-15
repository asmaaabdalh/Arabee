import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@arabee:progress_v2';

interface LearningProgress {
  completedLessons: string[];
  xp: number;
  streak: number;
  lastStudiedDate: string | null;
  dailyXP: number;
  dailyXPDate: string | null;
  weakLetters: string[];
}

interface LearningContextValue extends LearningProgress {
  isLoaded: boolean;
  completeLesson: (lessonId: string, xpEarned: number) => Promise<void>;
  isLessonCompleted: (lessonId: string) => boolean;
  resetProgress: () => Promise<void>;
  totalLettersLearned: number;
  dailyGoal: number;
  dailyProgress: number;
}

const defaultProgress: LearningProgress = {
  completedLessons: [],
  xp: 0,
  streak: 0,
  lastStudiedDate: null,
  dailyXP: 0,
  dailyXPDate: null,
  weakLetters: [],
};

const LearningContext = createContext<LearningContextValue>({
  ...defaultProgress,
  isLoaded: false,
  completeLesson: async () => {},
  isLessonCompleted: () => false,
  resetProgress: async () => {},
  totalLettersLearned: 0,
  dailyGoal: 50,
  dailyProgress: 0,
});

export function LearningProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<LearningProgress>(defaultProgress);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (raw) {
        try {
          setProgress(JSON.parse(raw));
        } catch {
          // ignore corrupt data
        }
      }
      setIsLoaded(true);
    });
  }, []);

  const save = useCallback(async (next: LearningProgress) => {
    setProgress(next);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 864e5).toISOString().slice(0, 10);

  const computeStreak = (current: LearningProgress, todayDate: string) => {
    const { lastStudiedDate, streak } = current;
    if (lastStudiedDate === todayDate) return streak; // already studied today
    if (lastStudiedDate === yesterday) return streak + 1; // continued streak
    return 1; // new streak
  };

  const completeLesson = useCallback(
    async (lessonId: string, xpEarned: number) => {
      setProgress((prev) => {
        const alreadyDone = prev.completedLessons.includes(lessonId);
        const newCompleted = alreadyDone
          ? prev.completedLessons
          : [...prev.completedLessons, lessonId];
        const xpGain = alreadyDone ? Math.floor(xpEarned / 2) : xpEarned;
        const newStreak = computeStreak(prev, today);
        const dailyXP = prev.dailyXPDate === today ? prev.dailyXP + xpGain : xpGain;
        const next: LearningProgress = {
          ...prev,
          completedLessons: newCompleted,
          xp: prev.xp + xpGain,
          streak: newStreak,
          lastStudiedDate: today,
          dailyXP,
          dailyXPDate: today,
        };
        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        return next;
      });
    },
    [today, yesterday]
  );

  const isLessonCompleted = useCallback(
    (lessonId: string) => progress.completedLessons.includes(lessonId),
    [progress.completedLessons]
  );

  const resetProgress = useCallback(async () => {
    await save(defaultProgress);
  }, [save]);

  // Letters learned = completed alphabet lessons × 7
  const alphabetLessonsCompleted = progress.completedLessons.filter((id) =>
    ['L1', 'L2', 'L3', 'L4'].includes(id)
  ).length;
  const totalLettersLearned = Math.min(alphabetLessonsCompleted * 7, 28);

  const dailyGoal = 50;
  const dailyXP = progress.dailyXPDate === today ? progress.dailyXP : 0;
  const dailyProgress = Math.min(dailyXP / dailyGoal, 1);

  return (
    <LearningContext.Provider
      value={{
        ...progress,
        isLoaded,
        completeLesson,
        isLessonCompleted,
        resetProgress,
        totalLettersLearned,
        dailyGoal,
        dailyProgress,
        dailyXP,
        streak: progress.lastStudiedDate === today || progress.lastStudiedDate === yesterday
          ? progress.streak
          : 0,
      }}
    >
      {children}
    </LearningContext.Provider>
  );
}

export const useLearning = () => useContext(LearningContext);
