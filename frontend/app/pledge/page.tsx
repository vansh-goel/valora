"use client";

import { useState, useEffect } from "react";
import { useStore } from "@/lib/store/useStore";
import { Nav } from "@/components/layout/Nav";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useAccount } from "wagmi";
import { usePledgeStreak } from "@/lib/hooks/useContract";
import { useHBARBalance, useStreakData } from "@/lib/hooks/useContractRead";
import { formatUnits } from "viem";

const streakDurations = [7, 14, 30];

export default function PledgePage() {
  const router = useRouter();
  const { currentLanguage, addStreak } = useStore();
  const { address, isConnected } = useAccount();
  const [selectedDuration, setSelectedDuration] = useState(7);
  const [pledgeAmount, setPledgeAmount] = useState("1");
  const [isProcessing, setIsProcessing] = useState(false);

  const { pledgeStreak, isPending: isPledging, error: pledgeError } = usePledgeStreak();
  const { balance } = useHBARBalance();
  const { streak: onChainStreak, isLoading: isLoadingStreak } = useStreakData();

  // Check for existing active streak
  const hasActiveStreak = onChainStreak && onChainStreak.pledge > 0n && !onChainStreak.claimed;

  useEffect(() => {
    if (hasActiveStreak) {
      alert("You already have an active streak! Please complete it before starting a new one.");
      router.push("/lesson");
    }
  }, [hasActiveStreak, router]);

  useEffect(() => {
    if (!currentLanguage) {
      router.push("/");
    }
  }, [currentLanguage, router]);

  if (!currentLanguage) {
    return null;
  }

  if (isLoadingStreak) {
    return (
      <div className="min-h-screen flex flex-col">
        <Nav />
        <main className="container flex-1 w-full py-8 lg:py-12 mx-auto">
          <div className="text-center py-20">
            <p className="text-lg text-foreground-muted">Checking for existing streak...</p>
          </div>
        </main>
      </div>
    );
  }

  const handlePledge = async () => {
    if (!isConnected || !address) {
      alert("Please connect your wallet");
      return;
    }

    // Check for existing active streak
    if (hasActiveStreak) {
      alert("You already have an active streak! Please complete it before starting a new one.");
      router.push("/lesson");
      return;
    }

    if (parseFloat(pledgeAmount) < 1) {
      alert("Minimum pledge is 1 HBAR");
      return;
    }

    if (parseFloat(balance) < parseFloat(pledgeAmount)) {
      alert("Insufficient HBAR balance");
      return;
    }

    setIsProcessing(true);

    try {
      await pledgeStreak(selectedDuration, pledgeAmount);
      const streak = {
        id: address,
        language: currentLanguage,
        totalDays: selectedDuration,
        daysCompleted: 0,
        pledgeAmount: pledgeAmount,
        startDate: Date.now(),
        claimed: false,
      };
      addStreak(streak);
      setTimeout(() => {
        router.push("/lesson");
      }, 2000);
    } catch (error) {
      console.error("Pledge error:", error);
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      if (errorMessage.includes("Streak already active")) {
        alert("You already have an active streak! Please complete it first.");
        router.push("/lesson");
      } else {
        alert(`Failed to pledge streak: ${errorMessage}`);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Nav />
      <main className="container flex-1 w-full py-8 lg:py-12 mx-auto">
        <div className="w-full max-w-6xl mx-auto px-4">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-10 lg:mb-12"
          >
            <h1 className="text-4xl lg:text-5xl font-bold mb-4 text-foreground">
              Pledge Your Streak
            </h1>
            <p className="text-lg lg:text-xl text-foreground-muted">
              Commit to learning <span className="font-semibold text-foreground">{currentLanguage}</span> for {selectedDuration} days
            </p>
          </motion.div>

          <div className="grid lg:grid-cols-3 gap-6 lg:gap-8">
            {/* Main Card */}
            <div className="lg:col-span-2">
              <Card className="p-6 lg:p-10">
                {/* Duration */}
                <div className="mb-10">
                  <h2 className="text-2xl lg:text-3xl font-bold mb-6 text-foreground">Streak Duration</h2>
                  <div className="grid grid-cols-3 gap-4">
                    {streakDurations.map((duration) => (
                      <button
                        key={duration}
                        onClick={() => setSelectedDuration(duration)}
                        className={`card p-6 text-center transition-all ${
                          selectedDuration === duration
                            ? "bg-gradient-to-br from-[var(--accent-primary)]/20 to-[var(--accent-info)]/20 border-[var(--accent-primary)]/60"
                            : "hover:bg-[var(--accent-primary)]/5"
                        }`}
                      >
                        <div className="text-4xl font-bold mb-2 text-foreground">{duration}</div>
                        <div className="text-base text-foreground-muted">days</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Amount */}
                <div className="mb-10">
                  <h2 className="text-2xl lg:text-3xl font-bold mb-6 text-foreground">Pledge Amount (HBAR)</h2>
                  <input
                    type="number"
                    min="1"
                    step="0.1"
                    value={pledgeAmount}
                    onChange={(e) => setPledgeAmount(e.target.value)}
                    className="input text-xl lg:text-2xl font-bold text-center p-6 mb-4"
                    placeholder="1.0"
                  />
                  <div className="space-y-2">
                    <p className="text-base lg:text-lg text-foreground-muted">
                      Minimum: 1 HBAR. You'll get it back if you complete your streak!
                    </p>
                    {isConnected && (
                      <p className="text-lg lg:text-xl font-semibold text-foreground">
                        Balance: {parseFloat(balance).toLocaleString('en-US', { 
                          minimumFractionDigits: 2, 
                          maximumFractionDigits: 8 
                        })} HBAR
                      </p>
                    )}
                  </div>
                </div>

                {/* Wallet */}
                {!isConnected ? (
                  <div className="text-center py-10">
                    <p className="text-lg lg:text-xl text-foreground-muted">
                      Please connect your wallet to continue.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="p-6 bg-[var(--accent-success)]/10 rounded-2xl border-2 border-[var(--accent-success)]/30">
                      <p className="text-lg font-semibold text-center text-foreground">
                        Wallet: {address?.slice(0, 8)}...{address?.slice(-6)}
                      </p>
                    </div>
                    {pledgeError && (
                      <div className="p-6 bg-[var(--accent-error)]/10 rounded-2xl border-2 border-[var(--accent-error)]/30">
                        <p className="text-lg text-foreground">
                          Error: {pledgeError.message}
                        </p>
                      </div>
                    )}
                    <Button
                      onClick={handlePledge}
                      variant="primary"
                      size="lg"
                      className="w-full"
                      disabled={isProcessing || isPledging}
                    >
                      {isProcessing || isPledging
                        ? "Processing..."
                        : `Pledge ${pledgeAmount} HBAR →`}
                    </Button>
                  </div>
                )}
              </Card>
            </div>

            {/* Info Card */}
            <div>
              <Card className="bg-gradient-to-br from-[var(--accent-warning)]/15 to-[var(--accent-error)]/15 border-[var(--accent-warning)]/30 h-full p-6 lg:p-8">
                <h3 className="text-2xl font-bold mb-6 text-foreground">How it works</h3>
                <ul className="space-y-4 text-base lg:text-lg text-foreground-muted">
                  <li className="flex items-start gap-3">
                    <span className="text-xl flex-shrink-0">✓</span>
                    <span>Complete daily lessons to maintain your streak</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-xl flex-shrink-0">✓</span>
                    <span>Finish all {selectedDuration} days to reclaim your {pledgeAmount} HBAR</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-xl flex-shrink-0">✓</span>
                    <span>Break your streak? Your pledge goes to successful learners</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-xl flex-shrink-0">✓</span>
                    <span>Earn XP and badges as you learn</span>
                  </li>
                </ul>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
