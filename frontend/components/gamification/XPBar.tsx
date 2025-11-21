"use client";

import { motion } from "framer-motion";
import { useStore } from "@/lib/store/useStore";

export function XPBar() {
  const { xp } = useStore();
  
  // Calculate level (100 XP per level)
  const level = Math.floor(xp / 100) + 1;
  const xpInCurrentLevel = xp % 100;
  const xpForNextLevel = 100;

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-bold">Level {level}</span>
        <span className="text-sm text-foreground/70">
          {xpInCurrentLevel}/{xpForNextLevel} XP
        </span>
      </div>
      <div className="w-full bg-foreground/10 h-3 rounded-full overflow-hidden">
        <motion.div
          className="bg-accent-yellow h-full rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${(xpInCurrentLevel / xpForNextLevel) * 100}%` }}
          transition={{ duration: 0.5 }}
        />
      </div>
    </div>
  );
}

