"use client";

import { useStore } from "@/lib/store/useStore";
import { Nav } from "@/components/layout/Nav";
import { Card } from "@/components/ui/Card";
import { useFarcasterWallet } from "@/lib/hooks/useFarcasterWallet";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
  const router = useRouter();
  const { user, xp, points, badges, streaks, currentStreak } = useStore();
  const { address } = useFarcasterWallet();

  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <main className="max-w-4xl mx-auto px-4 py-8 sm:py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="text-6xl mb-4">
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user.username || "User"}
                className="w-24 h-24 rounded-full mx-auto border-3 border-foreground"
              />
            ) : (
              "👤"
            )}
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold mb-2">
            {user?.username || address?.slice(0, 6) + "..." + address?.slice(-4) || "User"}
          </h1>
          {address && (
            <p className="text-sm text-foreground/70 font-mono">
              {address}
            </p>
          )}
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 sm:gap-6 mb-8">
          <Card className="p-6 text-center bg-accent-yellow">
            <div className="text-3xl font-bold mb-2">{xp}</div>
            <div className="text-sm text-foreground/70">Total XP</div>
          </Card>

          <Card className="p-6 text-center bg-accent-blue">
            <div className="text-3xl font-bold mb-2">{points}</div>
            <div className="text-sm text-foreground/70">Points</div>
          </Card>

          <Card className="p-6 text-center bg-accent-green">
            <div className="text-3xl font-bold mb-2">
              {currentStreak ? currentStreak.daysCompleted : 0}
            </div>
            <div className="text-sm text-foreground/70">Current Streak</div>
          </Card>

          <Card className="p-6 text-center bg-accent-rose">
            <div className="text-3xl font-bold mb-2">{badges.length}</div>
            <div className="text-sm text-foreground/70">Badges</div>
          </Card>
        </div>

        {currentStreak && (
          <Card className="p-6 mb-6">
            <h2 className="text-xl font-bold mb-4">Active Streak</h2>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-foreground/70">Language:</span>
                <span className="font-bold">{currentStreak.language}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-foreground/70">Progress:</span>
                <span className="font-bold">
                  {currentStreak.daysCompleted}/{currentStreak.totalDays} days
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-foreground/70">Pledge:</span>
                <span className="font-bold">{currentStreak.pledgeAmount} USDC</span>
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
              {currentStreak.daysCompleted >= currentStreak.totalDays && !currentStreak.claimed && (
                <Button
                  onClick={() => router.push("/rewards")}
                  variant="accent"
                  className="w-full mt-4"
                >
                  Claim Reward
                </Button>
              )}
            </div>
          </Card>
        )}

        {badges.length > 0 && (
          <Card className="p-6 mb-6">
            <h2 className="text-xl font-bold mb-4">Badges</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {badges.map((badge) => (
                <div
                  key={badge.id}
                  className="text-center p-4 bg-accent-yellow/30 rounded"
                >
                  <div className="text-3xl mb-2">{badge.icon}</div>
                  <div className="text-sm font-bold">{badge.name}</div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {streaks.length > 0 && (
          <Card className="p-6">
            <h2 className="text-xl font-bold mb-4">Streak History</h2>
            <div className="space-y-3">
              {streaks.map((streak) => (
                <div
                  key={streak.id}
                  className="p-4 bg-foreground/5 rounded border-2 border-foreground"
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="font-bold">{streak.language}</div>
                      <div className="text-sm text-foreground/70">
                        {streak.daysCompleted}/{streak.totalDays} days
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold">{streak.pledgeAmount} USDC</div>
                      <div className="text-sm text-foreground/70">
                        {streak.claimed ? "Claimed" : "Pending"}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </main>
    </div>
  );
}

