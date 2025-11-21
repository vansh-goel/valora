import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface User {
  address?: string;
  farcasterId?: string;
  username?: string;
  avatar?: string;
}

export interface Streak {
  id: string;
  language: string;
  totalDays: number;
  daysCompleted: number;
  pledgeAmount: string;
  startDate: number;
  lastCompletedDate?: number;
  claimed: boolean;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt: number;
}

export interface DailyCompletion {
  date: string; // YYYY-MM-DD
  language: string;
  completed: boolean;
  points: number;
  wordsLearned: number;
}

interface AppState {
  user: User | null;
  currentLanguage: string | null;
  xp: number;
  points: number; // Points for leaderboard
  badges: Badge[];
  streaks: Streak[];
  currentStreak: Streak | null;
  dailyCompletions: DailyCompletion[]; // Track daily completions
  currentStage: "learn" | "match" | "quiz" | null; // Current learning stage
  
  setUser: (user: User | null) => void;
  setCurrentLanguage: (language: string) => void;
  addXP: (amount: number) => void;
  addPoints: (amount: number) => void;
  addBadge: (badge: Badge) => void;
  addStreak: (streak: Streak) => void;
  updateStreak: (streakId: string, updates: Partial<Streak>) => void;
  setCurrentStreak: (streak: Streak | null) => void;
  setCurrentStage: (stage: "learn" | "match" | "quiz" | null) => void;
  markDayComplete: (language: string, points: number, wordsLearned: number) => void;
  reset: () => void;
}

const initialState = {
  user: null,
  currentLanguage: null,
  xp: 0,
  points: 0,
  badges: [],
  streaks: [],
  currentStreak: null,
  dailyCompletions: [],
  currentStage: null,
};

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      ...initialState,
      setUser: (user) => set({ user }),
      setCurrentLanguage: (language) => set({ currentLanguage: language }),
      addXP: (amount) => set((state) => ({ xp: state.xp + amount })),
      addPoints: (amount) => set((state) => ({ points: state.points + amount })),
      addBadge: (badge) =>
        set((state) => ({
          badges: [...state.badges, badge],
        })),
      addStreak: (streak) =>
        set((state) => ({
          streaks: [...state.streaks, streak],
          currentStreak: streak,
        })),
      updateStreak: (streakId, updates) =>
        set((state) => ({
          streaks: state.streaks.map((s) =>
            s.id === streakId ? { ...s, ...updates } : s
          ),
          currentStreak:
            state.currentStreak?.id === streakId
              ? { ...state.currentStreak, ...updates }
              : state.currentStreak,
        })),
      setCurrentStreak: (streak) => set({ currentStreak: streak }),
      setCurrentStage: (stage) => set({ currentStage: stage }),
      markDayComplete: (language, points, wordsLearned) => {
        const today = new Date().toISOString().split("T")[0];
        set((state) => {
          const existing = state.dailyCompletions.find(
            (d) => d.date === today && d.language === language
          );
          if (existing) {
            return {
              dailyCompletions: state.dailyCompletions.map((d) =>
                d.date === today && d.language === language
                  ? { ...d, completed: true, points, wordsLearned }
                  : d
              ),
              points: state.points + points,
            };
          }
          return {
            dailyCompletions: [
              ...state.dailyCompletions,
              { date: today, language, completed: true, points, wordsLearned },
            ],
            points: state.points + points,
          };
        });
      },
      reset: () => set(initialState),
    }),
    {
      name: "valora-storage",
    }
  )
);
