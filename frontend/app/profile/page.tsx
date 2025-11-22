"use client";

import { useStore } from "@/lib/store/useStore";
import { Nav } from "@/components/layout/Nav";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useAccount } from "wagmi";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
  const router = useRouter();
  const { user, xp, points, badges, streaks, currentStreak } = useStore();
  const { address } = useAccount();

  return (
    <div className="min-h-screen flex flex-col">
      <Nav />
      <main className="container flex-1 w-full py-8 lg:py-12">
        <div className="w-full max-w-6xl mx-auto px-4">
          {/* Profile Header */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-16"
          >
            <div className="text-9xl mb-6">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.username || "User"}
                  className="w-32 h-32 rounded-full mx-auto border-4 border-[var(--accent-primary)]"
                />
              ) : (
                "👤"
              )}
            </div>
            <h1 className="text-5xl lg:text-6xl font-bold mb-4 text-foreground">
              {user?.username || address?.slice(0, 8) + "..." + address?.slice(-6) || "User"}
            </h1>
            {address && (
              <p className="text-xl text-foreground-muted font-mono">
                {address}
              </p>
            )}
          </motion.div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            <Card className="bg-gradient-to-br from-[var(--accent-warning)]/20 to-[var(--accent-pink)]/20 border-[var(--accent-warning)]/30 text-center">
              <div className="text-5xl font-bold mb-3 text-foreground">{xp}</div>
              <div className="text-lg text-foreground-muted">Total XP</div>
            </Card>

            <Card className="bg-gradient-to-br from-[var(--accent-info)]/20 to-[var(--accent-blue)]/20 border-[var(--accent-info)]/30 text-center">
              <div className="text-5xl font-bold mb-3 text-foreground">{points}</div>
              <div className="text-lg text-foreground-muted">Points</div>
            </Card>

            <Card className="bg-gradient-to-br from-[var(--accent-success)]/20 to-[var(--accent-secondary)]/20 border-[var(--accent-success)]/30 text-center">
              <div className="text-5xl font-bold mb-3 text-foreground">
                {currentStreak ? currentStreak.daysCompleted : 0}
              </div>
              <div className="text-lg text-foreground-muted">Current Streak</div>
            </Card>

            <Card className="bg-gradient-to-br from-[var(--accent-error)]/20 to-[var(--accent-pink)]/20 border-[var(--accent-error)]/30 text-center">
              <div className="text-5xl font-bold mb-3 text-foreground">{badges.length}</div>
              <div className="text-lg text-foreground-muted">Badges</div>
            </Card>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Active Streak */}
            {currentStreak && (
              <Card>
                <h2 className="text-4xl font-bold mb-8 text-foreground">Active Streak</h2>
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <span className="text-xl text-foreground-muted">Language:</span>
                    <span className="text-2xl font-bold text-foreground">{currentStreak.language}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xl text-foreground-muted">Progress:</span>
                    <span className="text-2xl font-bold text-foreground">
                      {currentStreak.daysCompleted}/{currentStreak.totalDays} days
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xl text-foreground-muted">Pledge:</span>
                    <span className="text-2xl font-bold text-foreground">{currentStreak.pledgeAmount} HBAR</span>
                  </div>
                  <div className="w-full bg-[var(--card-border)] h-5 rounded-full mt-6 overflow-hidden">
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
                  {currentStreak.daysCompleted >= currentStreak.totalDays && !currentStreak.claimed && (
                    <Button
                      onClick={() => router.push("/rewards")}
                      variant="success"
                      size="lg"
                      className="w-full mt-6"
                    >
                      Claim Reward →
                    </Button>
                  )}
                </div>
              </Card>
            )}

            {/* Badges */}
            {badges.length > 0 && (
              <Card>
                <h2 className="text-4xl font-bold mb-8 text-foreground">Badges</h2>
                <div className="grid grid-cols-3 gap-6">
                  {badges.map((badge) => (
                    <div
                      key={badge.id}
                      className="text-center p-6 bg-gradient-to-br from-[var(--accent-warning)]/15 to-[var(--accent-pink)]/15 rounded-2xl border-2 border-[var(--accent-warning)]/20"
                    >
                      <div className="text-5xl mb-3">{badge.icon}</div>
                      <div className="text-base font-bold text-foreground">{badge.name}</div>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>

          {/* Streak History */}
          {streaks.length > 0 && (
            <Card className="mt-8">
              <h2 className="text-4xl font-bold mb-8 text-foreground">Streak History</h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {streaks.map((streak) => (
                  <div
                    key={streak.id}
                    className="p-6 bg-gradient-to-br from-[var(--accent-primary)]/10 to-[var(--accent-info)]/10 rounded-2xl border-2 border-[var(--accent-primary)]/20"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <div className="text-2xl font-bold text-foreground mb-2">{streak.language}</div>
                        <div className="text-lg text-foreground-muted">
                          {streak.daysCompleted}/{streak.totalDays} days
                        </div>
                      </div>
                    </div>
                    <div className="flex justify-between items-center pt-4 border-t-2 border-[var(--card-border)]">
                      <div className="text-xl font-bold text-foreground">{streak.pledgeAmount} HBAR</div>
                      <div className={`px-4 py-2 rounded-lg text-sm font-semibold ${
                        streak.claimed 
                          ? "bg-[var(--accent-success)]/20 text-foreground" 
                          : streak.daysCompleted >= streak.totalDays
                          ? "bg-[var(--accent-info)]/20 text-foreground"
                          : "bg-[var(--accent-warning)]/20 text-foreground"
                      }`}>
                        {streak.claimed 
                          ? "Claimed" 
                          : streak.daysCompleted >= streak.totalDays
                          ? "Ready to Claim"
                          : "In Progress"}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}

