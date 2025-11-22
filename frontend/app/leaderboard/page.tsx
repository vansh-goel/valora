"use client";

import { Nav } from "@/components/layout/Nav";
import { Card } from "@/components/ui/Card";
import { Loading } from "@/components/ui/Loading";
import { motion } from "framer-motion";
import { useLeaderboard } from "@/lib/hooks/useLeaderboard";
import { useStore } from "@/lib/store/useStore";
import { formatUnits } from "viem";

export default function LeaderboardPage() {
  const { leaderboard, isLoading } = useLeaderboard();
  const { currentStreak } = useStore();

  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  const getLanguageFromStreak = (address: string) => {
    // Try to get language from current streak if it matches
    if (currentStreak) {
      return currentStreak.language;
    }
    return "Learning";
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Nav />
      <main className="container flex-1 w-full py-8 lg:py-12 mx-auto">
        <div className="w-full max-w-5xl mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-10 lg:mb-12"
          >
            <h1 className="text-4xl lg:text-5xl font-bold mb-4 text-foreground">
              Leaderboard
            </h1>
            <p className="text-lg lg:text-xl text-foreground-muted">
              Top learners by streak completion
            </p>
          </motion.div>

          <Card className="p-6 lg:p-10">
            {isLoading ? (
              <div className="text-center py-20">
                <Loading />
                <p className="text-lg text-foreground-muted mt-4">Loading leaderboard...</p>
              </div>
            ) : leaderboard.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-xl lg:text-2xl text-foreground-muted">
                  No active streaks yet. Be the first to start learning!
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {leaderboard.map((entry, index) => {
                  const rank = index + 1;
                  const pledgeHBAR = parseFloat(formatUnits(entry.pledge, 8));
                  
                  return (
                    <motion.div
                      key={entry.address}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className={`p-6 rounded-xl border-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all ${
                        rank === 1
                          ? "bg-gradient-to-r from-[var(--accent-warning)]/20 to-[var(--accent-pink)]/20 border-[var(--accent-warning)]/40"
                          : rank === 2
                          ? "bg-gradient-to-r from-[var(--accent-info)]/15 to-[var(--accent-blue)]/15 border-[var(--accent-info)]/30"
                          : rank === 3
                          ? "bg-gradient-to-r from-[var(--accent-success)]/15 to-[var(--accent-secondary)]/15 border-[var(--accent-success)]/30"
                          : "bg-[var(--card-bg)] border-[var(--card-border)] hover:bg-[var(--accent-primary)]/5"
                      }`}
                    >
                      <div className="flex items-center gap-4 flex-1 min-w-0">
                        <div className="text-3xl lg:text-4xl font-bold w-12 lg:w-16 text-center flex-shrink-0">
                          {rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : `#${rank}`}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-lg lg:text-xl font-bold text-foreground mb-1 truncate">
                            {formatAddress(entry.address)}
                          </div>
                          <div className="text-sm lg:text-base text-foreground-muted">
                            {getLanguageFromStreak(entry.address)} • {entry.daysCompleted}/{entry.totalDays} days • {pledgeHBAR.toFixed(2)} HBAR
                          </div>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className="text-2xl lg:text-3xl font-bold text-foreground">
                          {entry.daysCompleted}
                        </div>
                        <div className="text-sm lg:text-base text-foreground-muted">days</div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      </main>
    </div>
  );
}
