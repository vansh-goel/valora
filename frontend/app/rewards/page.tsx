"use client";

import { useEffect, useState } from "react";
import { useStore } from "@/lib/store/useStore";
import { Nav } from "@/components/layout/Nav";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useAccount } from "wagmi";
import { useClaimReward } from "@/lib/hooks/useContract";
import { useStreakData } from "@/lib/hooks/useContractRead";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { formatUnits } from "viem";

export default function RewardsPage() {
  const router = useRouter();
  const { currentStreak, updateStreak } = useStore();
  const { address, isConnected } = useAccount();
  const { streak: onChainStreak, isLoading } = useStreakData();
  const { claimReward, isPending, error } = useClaimReward();
  const [claiming, setClaiming] = useState(false);

  useEffect(() => {
    if (!isConnected) {
      router.push("/");
    }
  }, [isConnected, router]);

  const handleClaim = async () => {
    if (!currentStreak || !onChainStreak) return;

    setClaiming(true);
    try {
      await claimReward();
      
      // Update local streak
      updateStreak(currentStreak.id, { claimed: true });
      
      // Redirect after a delay
      setTimeout(() => {
        router.push("/profile");
      }, 2000);
    } catch (err) {
      console.error("Claim error:", err);
    } finally {
      setClaiming(false);
    }
  };

  if (!isConnected) {
    return null;
  }

  const canClaim =
    onChainStreak &&
    onChainStreak.daysCompleted >= onChainStreak.totalDays &&
    !onChainStreak.claimed;

  const hasFailedStreak =
    onChainStreak &&
    onChainStreak.daysCompleted < onChainStreak.totalDays &&
    onChainStreak.pledge > 0n;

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
            <h1 className="text-6xl lg:text-7xl font-bold mb-6 text-foreground">Rewards</h1>
          </motion.div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2">
              {isLoading ? (
                <Card>
                  <div className="text-center py-12">
                    <p className="text-2xl text-foreground-muted">Loading streak data...</p>
                  </div>
                </Card>
              ) : !onChainStreak || onChainStreak.pledge === 0n ? (
                <Card>
                  <div className="text-center py-12">
                    <div className="text-8xl mb-6">📚</div>
                    <p className="text-2xl mb-8 text-foreground-muted">No active streak found</p>
                    <Button onClick={() => router.push("/")} variant="primary" size="lg">
                      Start a Streak →
                    </Button>
                  </div>
                </Card>
              ) : canClaim ? (
                <Card className="bg-gradient-to-br from-[var(--accent-success)]/20 to-[var(--accent-secondary)]/20 border-[var(--accent-success)]/40">
                  <motion.div
                    initial={{ scale: 0.95 }}
                    animate={{ scale: 1 }}
                    className="text-center"
                  >
                    <div className="text-9xl mb-8">🎉</div>
                    <h2 className="text-5xl font-bold mb-6 text-foreground">Streak Complete!</h2>
                    <p className="text-2xl mb-8 text-foreground-muted">
                      You've completed {onChainStreak.daysCompleted} days of learning!
                    </p>
                    <div className="text-5xl font-bold mb-10 text-foreground">
                      Claim {formatUnits(onChainStreak.pledge, 8)} HBAR
                    </div>

                    {claiming && !isPending ? (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center"
                      >
                        <p className="text-3xl font-bold mb-4 text-foreground">Reward claimed successfully!</p>
                        <p className="text-xl text-foreground-muted">
                          Redirecting to profile...
                        </p>
                      </motion.div>
                    ) : (
                      <Button
                        onClick={handleClaim}
                        variant="success"
                        size="lg"
                        className="w-full"
                        disabled={isPending || claiming}
                      >
                        {isPending || claiming ? "Claiming..." : "Claim Reward →"}
                      </Button>
                    )}

                    {error && (
                      <div className="mt-6 p-6 bg-[var(--accent-error)]/10 rounded-2xl border-2 border-[var(--accent-error)]/30">
                        <p className="text-lg text-foreground">
                          Error: {error.message}
                        </p>
                      </div>
                    )}
                  </motion.div>
                </Card>
              ) : hasFailedStreak ? (
                <Card className="bg-gradient-to-br from-[var(--accent-error)]/15 to-[var(--accent-pink)]/15 border-[var(--accent-error)]/30">
                  <div className="text-center">
                    <div className="text-9xl mb-8">💔</div>
                    <h2 className="text-5xl font-bold mb-6 text-foreground">Streak Broken</h2>
                    <p className="text-2xl mb-4 text-foreground-muted">
                      You completed {Number(onChainStreak.daysCompleted)} out of{" "}
                      {Number(onChainStreak.totalDays)} days.
                    </p>
                    <p className="text-xl mb-10 text-foreground-muted">
                      Your pledge will be redistributed to successful learners.
                    </p>
                    <Button
                      onClick={() => router.push("/")}
                      variant="secondary"
                      size="lg"
                      className="w-full"
                    >
                      Start New Streak →
                    </Button>
                  </div>
                </Card>
              ) : (
                <Card>
                  <div className="text-center py-12">
                    <div className="text-6xl mb-6">✅</div>
                    <p className="text-2xl mb-8 text-foreground-muted">Reward already claimed</p>
                    <Button onClick={() => router.push("/profile")} variant="primary" size="lg">
                      View Profile →
                    </Button>
                  </div>
                </Card>
              )}
            </div>

            {/* Sidebar */}
            {currentStreak && (
              <div>
                <Card>
                  <h3 className="text-3xl font-bold mb-6 text-foreground">Current Streak Progress</h3>
                  <div className="space-y-6">
                    <div className="flex justify-between items-center">
                      <span className="text-lg text-foreground-muted">Language:</span>
                      <span className="text-xl font-bold text-foreground">{currentStreak.language}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-lg text-foreground-muted">Progress:</span>
                      <span className="text-xl font-bold text-foreground">
                        {currentStreak.daysCompleted}/{currentStreak.totalDays} days
                      </span>
                    </div>
                    <div className="w-full bg-[var(--card-border)] h-4 rounded-full mt-6 overflow-hidden">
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
                  </div>
                </Card>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

