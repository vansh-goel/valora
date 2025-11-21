"use client";

import { useEffect, useState } from "react";
import { useStore } from "@/lib/store/useStore";
import { Nav } from "@/components/layout/Nav";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useFarcasterWallet } from "@/lib/hooks/useFarcasterWallet";
import { useClaimReward } from "@/lib/hooks/useFarcasterWallet";
import { useStreakData } from "@/lib/hooks/useContractRead";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { triggerHaptic } from "@/lib/utils/farcaster";

export default function RewardsPage() {
  const router = useRouter();
  const { currentStreak, updateStreak } = useStore();
  const { address, isConnected } = useFarcasterWallet();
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
      // Trigger haptic before claiming
      await triggerHaptic('medium');
      
      await claimReward();
      
      // Trigger success haptic after successful claim
      await triggerHaptic('success');
      
      // Update local streak
      updateStreak(currentStreak.id, { claimed: true });
      
      // Redirect after a delay
      setTimeout(() => {
        router.push("/profile");
      }, 2000);
    } catch (err) {
      console.error("Claim error:", err);
      await triggerHaptic('error');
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
    <div className="min-h-screen bg-background">
      <Nav />
      <main className="max-w-2xl mx-auto px-4 py-8 sm:py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl sm:text-4xl font-bold mb-4">Rewards</h1>
        </motion.div>

        {isLoading ? (
          <Card className="p-6 text-center">
            <p>Loading streak data...</p>
          </Card>
        ) : !onChainStreak || onChainStreak.pledge === 0n ? (
          <Card className="p-6 text-center">
            <p className="text-lg mb-4">No active streak found</p>
            <Button onClick={() => router.push("/")} variant="accent">
              Start a Streak
            </Button>
          </Card>
        ) : canClaim ? (
          <Card className="p-6 sm:p-8 bg-accent-green/20">
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="text-center mb-6"
            >
              <div className="text-6xl mb-4">🎉</div>
              <h2 className="text-2xl font-bold mb-2">Streak Complete!</h2>
              <p className="text-lg mb-4">
                You've completed {onChainStreak.daysCompleted} days of learning!
              </p>
              <div className="text-3xl font-bold text-accent-green mb-6">
                Claim {Number(onChainStreak.pledge) / 1e6} USDC
              </div>
            </motion.div>

            {claiming && !isPending ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center"
              >
                <p className="text-lg font-bold mb-4">Reward claimed successfully!</p>
                <p className="text-sm text-foreground/70">
                  Redirecting to profile...
                </p>
              </motion.div>
            ) : (
              <Button
                onClick={handleClaim}
                variant="accent"
                size="lg"
                className="w-full"
                disabled={isPending || claiming}
              >
                {isPending || claiming ? "Claiming..." : "Claim Reward"}
              </Button>
            )}

            {error && (
              <p className="text-sm text-red-500 mt-4 text-center">
                Error: {error.message}
              </p>
            )}
          </Card>
        ) : hasFailedStreak ? (
          <Card className="p-6 sm:p-8 bg-accent-rose/20">
            <div className="text-center mb-6">
              <div className="text-6xl mb-4">💔</div>
              <h2 className="text-2xl font-bold mb-2">Streak Broken</h2>
              <p className="text-lg mb-4">
                You completed {Number(onChainStreak.daysCompleted)} out of{" "}
                {Number(onChainStreak.totalDays)} days.
              </p>
              <p className="text-sm text-foreground/70">
                Your pledge will be redistributed to successful learners.
              </p>
            </div>
            <Button
              onClick={() => router.push("/")}
              variant="secondary"
              size="lg"
              className="w-full"
            >
              Start New Streak
            </Button>
          </Card>
        ) : (
          <Card className="p-6 text-center">
            <p className="text-lg mb-4">Reward already claimed</p>
            <Button onClick={() => router.push("/profile")} variant="accent">
              View Profile
            </Button>
          </Card>
        )}

        {currentStreak && (
          <Card className="p-6 mt-6">
            <h3 className="font-bold mb-4">Current Streak Progress</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Language:</span>
                <span className="font-bold">{currentStreak.language}</span>
              </div>
              <div className="flex justify-between">
                <span>Progress:</span>
                <span className="font-bold">
                  {currentStreak.daysCompleted}/{currentStreak.totalDays} days
                </span>
              </div>
              <div className="w-full bg-foreground/10 h-3 rounded-full mt-4">
                <motion.div
                  className="bg-accent-yellow h-full rounded-full"
                  initial={{ width: 0 }}
                  animate={{
                    width: `${
                      (currentStreak.daysCompleted / currentStreak.totalDays) * 100
                    }%`,
                  }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            </div>
          </Card>
        )}
      </main>
    </div>
  );
}

