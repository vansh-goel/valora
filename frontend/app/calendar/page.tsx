"use client";

import { useStore } from "@/lib/store/useStore";
import { Nav } from "@/components/layout/Nav";
import { Card } from "@/components/ui/Card";
import { motion } from "framer-motion";
import { useFarcasterWallet } from "@/lib/hooks/useFarcasterWallet";
import { useStreakData } from "@/lib/hooks/useContractRead";

export default function CalendarPage() {
  const { currentStreak, dailyCompletions, points } = useStore();
  const { address } = useFarcasterWallet();
  const { streak: onChainStreak } = useStreakData();

  // Get current month dates
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startingDayOfWeek = firstDay.getDay();

  // Create calendar grid
  const calendarDays: (Date | null)[] = [];
  
  // Add empty cells for days before month starts
  for (let i = 0; i < startingDayOfWeek; i++) {
    calendarDays.push(null);
  }
  
  // Add all days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(new Date(year, month, day));
  }

  const isCompleted = (date: Date): boolean => {
    const dateStr = date.toISOString().split("T")[0];
    return dailyCompletions.some(
      (d) => d.date === dateStr && d.completed
    );
  };

  const isToday = (date: Date | null): boolean => {
    if (!date) return false;
    const todayStr = today.toISOString().split("T")[0];
    const dateStr = date.toISOString().split("T")[0];
    return todayStr === dateStr;
  };

  const getCompletionForDate = (date: Date) => {
    const dateStr = date.toISOString().split("T")[0];
    return dailyCompletions.find((d) => d.date === dateStr);
  };

  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <main className="max-w-4xl mx-auto px-4 py-8 sm:py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl sm:text-4xl font-bold mb-4">Calendar & Streaks</h1>
        </motion.div>

        {/* Pledge Info */}
        {currentStreak && (
          <Card className="p-6 mb-6">
            <h2 className="text-xl font-bold mb-4">Active Pledge</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <div className="text-sm text-foreground/70">Language</div>
                <div className="text-lg font-bold">{currentStreak.language}</div>
              </div>
              <div>
                <div className="text-sm text-foreground/70">Days</div>
                <div className="text-lg font-bold">
                  {currentStreak.daysCompleted}/{currentStreak.totalDays}
                </div>
              </div>
              <div>
                <div className="text-sm text-foreground/70">Amount Staked</div>
                <div className="text-lg font-bold">{currentStreak.pledgeAmount} USDC</div>
              </div>
              <div>
                <div className="text-sm text-foreground/70">Points</div>
                <div className="text-lg font-bold">{points}</div>
              </div>
            </div>
            <div className="w-full bg-foreground/10 h-3 rounded-full mt-4">
              <motion.div
                className="bg-accent-green h-full rounded-full"
                initial={{ width: 0 }}
                animate={{
                  width: `${
                    (currentStreak.daysCompleted / currentStreak.totalDays) * 100
                  }%`,
                }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </Card>
        )}

        {/* Calendar */}
        <Card className="p-6 mb-6">
          <h2 className="text-xl font-bold mb-4">
            {today.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
          </h2>
          
          <div className="grid grid-cols-7 gap-2 mb-2">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <div key={day} className="text-center text-sm font-bold text-foreground/70">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {calendarDays.map((date, index) => {
              if (!date) {
                return <div key={index} className="aspect-square" />;
              }

              const completed = isCompleted(date);
              const isTodayDate = isToday(date);
              const completion = getCompletionForDate(date);

              return (
                <motion.div
                  key={date.toISOString()}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.01 }}
                  className={`aspect-square rounded border-2 border-foreground flex flex-col items-center justify-center p-1 ${
                    completed
                      ? "bg-accent-green"
                      : isTodayDate
                      ? "bg-accent-yellow"
                      : "bg-paper"
                  }`}
                >
                  <div className="text-sm font-bold">{date.getDate()}</div>
                  {completed && completion && (
                    <div className="text-xs">+{completion.points}</div>
                  )}
                  {completed && <div className="text-xs">✓</div>}
                </motion.div>
              );
            })}
          </div>

          <div className="flex gap-4 mt-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-accent-green rounded border-2 border-foreground" />
              <span>Completed</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-accent-yellow rounded border-2 border-foreground" />
              <span>Today</span>
            </div>
          </div>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="p-6 text-center">
            <div className="text-3xl font-bold mb-2">
              {dailyCompletions.filter((d) => d.completed).length}
            </div>
            <div className="text-sm text-foreground/70">Days Completed</div>
          </Card>
          <Card className="p-6 text-center">
            <div className="text-3xl font-bold mb-2">{points}</div>
            <div className="text-sm text-foreground/70">Total Points</div>
          </Card>
          <Card className="p-6 text-center">
            <div className="text-3xl font-bold mb-2">
              {dailyCompletions.reduce((sum, d) => sum + d.wordsLearned, 0)}
            </div>
            <div className="text-sm text-foreground/70">Words Learned</div>
          </Card>
        </div>
      </main>
    </div>
  );
}

