"use client";

import { motion } from "framer-motion";
import { useStore } from "@/lib/store/useStore";

export function StreakCounter() {
  const { currentStreak } = useStore();

  if (!currentStreak) {
    return null;
  }

  const progress = (currentStreak.daysCompleted / currentStreak.totalDays) * 100;

  return (
    <div className="brutal-card p-4 bg-accent-yellow">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <motion.span
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="text-2xl"
          >
            🔥
          </motion.span>
          <span className="font-bold">Streak</span>
        </div>
        <span className="text-lg font-bold">
          {currentStreak.daysCompleted}/{currentStreak.totalDays}
        </span>
      </div>
      <div className="w-full bg-foreground/20 h-2 rounded-full">
        <motion.div
          className="bg-accent-rose h-full rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5 }}
        />
      </div>
    </div>
  );
}

