"use client";

import { useStore } from "@/lib/store/useStore";
import { Nav } from "@/components/layout/Nav";
import { Card } from "@/components/ui/Card";
import { motion } from "framer-motion";
import { useAccount } from "wagmi";
import { useStreakData } from "@/lib/hooks/useContractRead";

export default function CalendarPage() {
  const { currentStreak, dailyCompletions, points } = useStore();
  const { address } = useAccount();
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
    <div className="min-h-screen flex flex-col">
      <Nav />
      <main className="container flex-1 w-full py-8 lg:py-12 mx-auto">
        <div className="w-full max-w-6xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-16"
          >
            <h1 className="text-6xl lg:text-7xl font-bold mb-6 text-foreground">Calendar & Streaks</h1>
          </motion.div>

          <div className="grid lg:grid-cols-3 gap-8 mb-12">
            {/* Pledge Info */}
            {currentStreak && (
              <Card className="lg:col-span-2 bg-gradient-to-br from-[var(--accent-primary)]/10 to-[var(--accent-info)]/10 border-[var(--accent-primary)]/30">
                <h2 className="text-3xl font-bold mb-6 text-foreground">Active Pledge</h2>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                  <div>
                    <div className="text-lg text-foreground-muted mb-2">Language</div>
                    <div className="text-2xl font-bold text-foreground">{currentStreak.language}</div>
                  </div>
                  <div>
                    <div className="text-lg text-foreground-muted mb-2">Days</div>
                    <div className="text-2xl font-bold text-foreground">
                      {currentStreak.daysCompleted}/{currentStreak.totalDays}
                    </div>
                  </div>
                  <div>
                    <div className="text-lg text-foreground-muted mb-2">Amount Staked</div>
                    <div className="text-2xl font-bold text-foreground">{currentStreak.pledgeAmount} HBAR</div>
                  </div>
                  <div>
                    <div className="text-lg text-foreground-muted mb-2">Points</div>
                    <div className="text-2xl font-bold text-foreground">{points}</div>
                  </div>
                </div>
                <div className="w-full bg-[var(--card-border)] h-5 rounded-full overflow-hidden">
                  <motion.div
                    className="bg-gradient-to-r from-[var(--accent-success)] to-[var(--accent-secondary)] h-full rounded-full"
                    initial={{ width: 0 }}
                    animate={{
                      width: `${
                        (currentStreak.daysCompleted / currentStreak.totalDays) * 100
                      }%`,
                    }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                  />
                </div>
              </Card>
            )}

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-4">
              <Card className="bg-gradient-to-br from-[var(--accent-success)]/15 to-[var(--accent-secondary)]/15 border-[var(--accent-success)]/30 text-center">
                <div className="text-4xl font-bold mb-2 text-foreground">
                  {dailyCompletions.filter((d) => d.completed).length}
                </div>
                <div className="text-lg text-foreground-muted">Days Completed</div>
              </Card>
              <Card className="bg-gradient-to-br from-[var(--accent-info)]/15 to-[var(--accent-blue)]/15 border-[var(--accent-info)]/30 text-center">
                <div className="text-4xl font-bold mb-2 text-foreground">{points}</div>
                <div className="text-lg text-foreground-muted">Total Points</div>
              </Card>
              <Card className="bg-gradient-to-br from-[var(--accent-warning)]/15 to-[var(--accent-pink)]/15 border-[var(--accent-warning)]/30 text-center">
                <div className="text-4xl font-bold mb-2 text-foreground">
                  {dailyCompletions.reduce((sum, d) => sum + d.wordsLearned, 0)}
                </div>
                <div className="text-lg text-foreground-muted">Words Learned</div>
              </Card>
            </div>
          </div>

          {/* Calendar */}
          <Card>
            <h2 className="text-4xl font-bold mb-8 text-foreground">
              {today.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
            </h2>
            
            <div className="grid grid-cols-7 gap-3 mb-4">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                <div key={day} className="text-center text-lg font-bold text-foreground-muted py-2">
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-3">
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
                    className={`aspect-square rounded-2xl border-2 flex flex-col items-center justify-center p-2 transition-all ${
                      completed
                        ? "bg-gradient-to-br from-[var(--accent-success)] to-[var(--accent-secondary)] border-[var(--accent-success)]/40"
                        : isTodayDate
                        ? "bg-gradient-to-br from-[var(--accent-warning)] to-[var(--accent-pink)] border-[var(--accent-warning)]/40"
                        : "bg-[var(--card-bg)] border-[var(--card-border)] hover:border-[var(--accent-primary)]/30"
                    }`}
                  >
                    <div className="text-lg font-bold text-foreground">{date.getDate()}</div>
                    {completed && completion && (
                      <div className="text-xs font-semibold text-foreground">+{completion.points}</div>
                    )}
                    {completed && <div className="text-sm">✓</div>}
                  </motion.div>
                );
              })}
            </div>

            <div className="flex gap-8 mt-8 text-lg">
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 bg-gradient-to-br from-[var(--accent-success)] to-[var(--accent-secondary)] rounded-lg border-2 border-[var(--accent-success)]/40" />
                <span className="text-foreground-muted">Completed</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 bg-gradient-to-br from-[var(--accent-warning)] to-[var(--accent-pink)] rounded-lg border-2 border-[var(--accent-warning)]/40" />
                <span className="text-foreground-muted">Today</span>
              </div>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}

