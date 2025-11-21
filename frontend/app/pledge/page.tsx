"use client";

import { useState } from "react";
import { useStore } from "@/lib/store/useStore";
import { Nav } from "@/components/layout/Nav";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  usePledgeStreak,
} from "@/lib/hooks/useFarcasterWallet";
import {
  useUSDCAllowance,
  useUSDCBalance,
} from "@/lib/hooks/useContractRead";
import { useFarcasterWallet } from "@/lib/hooks/useFarcasterWallet";
import { triggerHaptic } from "@/lib/utils/farcaster";

const streakDurations = [7, 14, 30];

export default function PledgePage() {
  const router = useRouter();
  const { currentLanguage, addStreak } = useStore();
  const { address, isConnected, isLoading: walletLoading } = useFarcasterWallet();

  const [selectedDuration, setSelectedDuration] = useState(7);
  const [pledgeAmount, setPledgeAmount] = useState("1");
  const [isProcessing, setIsProcessing] = useState(false);

  const { pledgeStreak, isPending: isPledging, error: pledgeError } = usePledgeStreak();
  const { allowance } = useUSDCAllowance();
  const { balance } = useUSDCBalance();

  if (!currentLanguage) {
    router.push("/");
    return null;
  }

  const handlePledge = async () => {
    if (!isConnected || !address) {
      alert("Please connect your Farcaster wallet");
      return;
    }

    if (parseFloat(pledgeAmount) < 1) {
      alert("Minimum pledge is 1 USDC");
      return;
    }

    if (parseFloat(balance) < parseFloat(pledgeAmount)) {
      alert("Insufficient USDC balance");
      return;
    }

    setIsProcessing(true);

    try {
      // Trigger haptic for starting pledge
      await triggerHaptic('medium');
      
      // Pledge streak (approval is handled inside the hook)
      await pledgeStreak(selectedDuration, pledgeAmount);
      
      // Trigger success haptic after successful pledge
      await triggerHaptic('success');

      // Create local streak record
      const streak = {
        id: Date.now().toString(),
        language: currentLanguage,
        totalDays: selectedDuration,
        daysCompleted: 0,
        pledgeAmount: pledgeAmount,
        startDate: Date.now(),
        claimed: false,
      };

      addStreak(streak);
      
      // Wait a bit then redirect
      setTimeout(() => {
        router.push("/lesson");
      }, 2000);
    } catch (error) {
      console.error("Pledge error:", error);
      await triggerHaptic('error');
      alert(`Failed to pledge streak: ${error instanceof Error ? error.message : "Unknown error"}`);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <main className="max-w-2xl mx-auto px-4 py-8 sm:py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl sm:text-4xl font-bold mb-4">
            Pledge Your Streak
          </h1>
          <p className="text-lg text-foreground/70">
            Commit to learning {currentLanguage} for {selectedDuration} days
          </p>
        </motion.div>

        <Card className="p-6 sm:p-8 mb-6">
          <h2 className="text-xl font-bold mb-4">Streak Duration</h2>
          <div className="grid grid-cols-3 gap-4 mb-6">
            {streakDurations.map((duration) => (
              <button
                key={duration}
                onClick={() => setSelectedDuration(duration)}
                className={`brutal-card p-4 text-center ${
                  selectedDuration === duration
                    ? "bg-accent-yellow"
                    : "bg-paper"
                }`}
              >
                <div className="text-2xl font-bold">{duration}</div>
                <div className="text-sm text-foreground/70">days</div>
              </button>
            ))}
          </div>

          <h2 className="text-xl font-bold mb-4">Pledge Amount (USDC)</h2>
          <div className="mb-6">
            <input
              type="number"
              min="1"
              step="0.1"
              value={pledgeAmount}
              onChange={(e) => setPledgeAmount(e.target.value)}
              className="w-full brutal-border p-4 text-lg font-bold bg-paper"
              placeholder="1.0"
            />
            <p className="text-sm text-foreground/70 mt-2">
              Minimum: 1 USDC. You'll get it back if you complete your streak!
            </p>
            {isConnected && (
              <p className="text-sm text-foreground/60 mt-1">
                Balance: {parseFloat(balance).toFixed(2)} USDC
              </p>
            )}
          </div>

          {walletLoading ? (
            <div className="space-y-4">
              <p className="text-sm text-foreground/70 text-center">
                Loading Farcaster wallet...
              </p>
            </div>
          ) : !isConnected ? (
            <div className="space-y-4">
              <p className="text-sm text-foreground/70 text-center">
                Farcaster wallet not detected. Please open this app in a Farcaster client.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 bg-accent-green/20 rounded border-2 border-foreground">
                <p className="text-sm font-medium text-center">
                  Farcaster Wallet: {address?.slice(0, 6)}...{address?.slice(-4)}
                </p>
              </div>
              {pledgeError && (
                <div className="p-4 bg-accent-rose/20 rounded border-2 border-foreground">
                  <p className="text-sm text-red-600">
                    Error: {pledgeError.message}
                  </p>
                </div>
              )}
              <Button
                onClick={handlePledge}
                variant="accent"
                size="lg"
                className="w-full"
                disabled={isProcessing || isPledging}
              >
                {isProcessing || isPledging
                  ? "Processing..."
                  : `Pledge ${pledgeAmount} USDC`}
              </Button>
            </div>
          )}
        </Card>

        <Card className="p-6 bg-accent-yellow/30">
          <h3 className="font-bold mb-2">How it works:</h3>
          <ul className="text-sm space-y-2 text-foreground/80">
            <li>• Complete daily lessons to maintain your streak</li>
            <li>• Finish all {selectedDuration} days to reclaim your {pledgeAmount} USDC</li>
            <li>• Break your streak? Your pledge goes to successful learners</li>
            <li>• Earn XP and badges as you learn</li>
          </ul>
        </Card>
      </main>
    </div>
  );
}

