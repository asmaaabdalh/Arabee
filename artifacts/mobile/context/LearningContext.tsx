import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

const STORAGE_KEY = '@arabee:progress_v2';

const API_BASE = process.env.EXPO_PUBLIC_DOMAIN
  ? `https://${process.env.EXPO_PUBLIC_DOMAIN}`
  : '';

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

async function getAuthToken(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync('auth_session_token');
  } catch {
    return null;
  }
}

async function fetchProgressFromServer(token: string): Promise<LearningProgress | null> {
  try {
    const res = await fetch(`${API_BASE}/api/progress`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data.progress) return null;
    const p = data.progress;
    return {
      completedLessons: p.completedLessons ?? [],
      xp: p.xp ?? 0,
      streak: p.streak ?? 0,
      lastStudiedDate: p.lastStudiedDate ?? null,
      dailyXP: p.dailyXp ?? 0,
      dailyXPDate: p.dailyXpDate ?? null,
      weakLetters: [],
    };
  } catch {
    return null;
  }
}

async function saveProgressToServer(progress: LearningProgress, token: string): Promise<void> {
  try {
    await fetch(`${API_BASE}/api/progress`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        completedLessons: progress.completedLessons,
        xp: progress.xp,
        streak: progress.streak,
        lastStudiedDate: progress.lastStudiedDate,
        dailyXp: progress.dailyXP,
        dailyXpDate: progress.dailyXPDate,
      }),
    });
  } catch {
    // Local AsyncStorage is the fallback source of truth
  }
}

export function LearningProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<LearningProgress>(defaultProgress);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      // Try server first if token exists
      const token = await getAuthToken();
      if (token && API_BASE) {
        const serverProgress = await fetchProgressFromServer(token);
        if (serverProgress) {
          setProgress(serverProgress);
          // Sync server data to local cache
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(serverProgress));
          setIsLoaded(true);
          return;
        }
      }
      // Fall back to local AsyncStorage
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        try {
          setProgress(JSON.parse(raw));
        } catch {
          // ignore corrupt data
        }
      }
      setIsLoaded(true);
    })();
  }, []);

  const save = useCallback(async (next: LearningProgress) => {
    setProgress(next);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    // Sync to server in background
    const token = await getAuthToken();
    if (token && API_BASE) {
      saveProgressToServer(next, token);
    }
  }, []);

  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 864e5).toISOString().slice(0, 10);

  const computeStreak = (current: LearningProgress, todayDate: string) => {
    const { lastStudiedDate, streak } = current;
    if (lastStudiedDate === todayDate) return streak;
    if (lastStudiedDate === yesterday) return streak + 1;
    return 1;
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
        // Save async without blocking the state update
        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        getAuthToken().then((token) => {
          if (token && API_BASE) saveProgressToServer(next, token);
        });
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
