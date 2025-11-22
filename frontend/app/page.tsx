"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Nav } from "@/components/layout/Nav";
import { useStore } from "@/lib/store/useStore";
import { useRouter } from "next/navigation";
import { useAccount } from "wagmi";
import { useStreakData } from "@/lib/hooks/useContractRead";
import { formatUnits } from "viem";
import spanishData from "@/lib/data/spanish.json";
import frenchData from "@/lib/data/french.json";
import germanData from "@/lib/data/german.json";
import italianData from "@/lib/data/italian.json";
import portugueseData from "@/lib/data/portuguese.json";
import japaneseData from "@/lib/data/japanese.json";

const languages = [
  { name: "Spanish", code: "es", data: spanishData, emoji: "🇪🇸" },
  { name: "French", code: "fr", data: frenchData, emoji: "🇫🇷" },
  { name: "German", code: "de", data: germanData, emoji: "🇩🇪" },
  { name: "Italian", code: "it", data: italianData, emoji: "🇮🇹" },
  { name: "Portuguese", code: "pt", data: portugueseData, emoji: "🇵🇹" },
  { name: "Japanese", code: "ja", data: japaneseData, emoji: "🇯🇵" },
];

export default function Home() {
  const router = useRouter();
  const { setCurrentLanguage, currentStreak, updateStreak, addStreak, currentLanguage } = useStore();
  const { address, isConnected } = useAccount();
  const { streak: onChainStreak, isLoading: isLoadingStreak } = useStreakData();
  const [selectedLanguage, setSelectedLanguage] = useState<string | null>(null);

  // Sync on-chain streak with local store
  useEffect(() => {
    if (onChainStreak && onChainStreak.pledge > 0n && address) {
      const streakId = `streak-${address}`;
      // Check if we have a local streak, if not create one
      if (!currentStreak) {
        const streak = {
          id: streakId,
          language: currentLanguage || "Learning",
          totalDays: Number(onChainStreak.totalDays),
          daysCompleted: Number(onChainStreak.daysCompleted),
          pledgeAmount: parseFloat(formatUnits(onChainStreak.pledge, 8)).toFixed(2),
          startDate: Number(onChainStreak.startDate) * 1000,
          claimed: onChainStreak.claimed,
        };
        addStreak(streak);
      } else {
        // Update existing streak with on-chain data
        updateStreak(currentStreak.id, {
          daysCompleted: Number(onChainStreak.daysCompleted),
          claimed: onChainStreak.claimed,
        });
      }
    }
  }, [onChainStreak, address, currentStreak, currentLanguage, updateStreak, addStreak]);

  const handleLanguageSelect = (language: string) => {
    // Don't allow language selection if there's an active streak
    if (onChainStreak && onChainStreak.pledge > 0n && !onChainStreak.claimed) {
      return;
    }
    setSelectedLanguage(language);
    setCurrentLanguage(language);
  };

  const handleStartStreak = () => {
    // Don't allow starting new streak if there's an active one
    if (onChainStreak && onChainStreak.pledge > 0n && !onChainStreak.claimed) {
      alert("You already have an active streak! Please complete it first.");
      return;
    }
    if (selectedLanguage) {
      router.push("/pledge");
    }
  };

  const handleContinueStreak = () => {
    if (currentStreak || (onChainStreak && onChainStreak.pledge > 0n)) {
      router.push("/lesson");
    }
  };

  const hasActiveStreak = onChainStreak && onChainStreak.pledge > 0n && !onChainStreak.claimed;

  return (
    <div className="min-h-screen flex flex-col">
      <Nav />
      <main className="container flex-1 w-full py-8 lg:py-12 mx-auto">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12 lg:mb-16 px-4"
        >
          <h1 className="text-4xl lg:text-6xl font-bold mb-4 text-foreground">
            Learn Languages, Build Streaks
          </h1>
          <p className="text-lg lg:text-xl text-foreground-muted max-w-3xl mx-auto">
            Commit to daily learning by staking HBAR. Complete your streak to reclaim your deposit.
          </p>
        </motion.div>

        {/* Active Streak */}
        {(hasActiveStreak || currentStreak) && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-12 px-4"
          >
            <Card className="bg-gradient-to-br from-[var(--accent-success)]/20 to-[var(--accent-secondary)]/20 border-[var(--accent-success)]/40">
              <div className="flex flex-col lg:flex-row items-center gap-6 p-6 lg:p-8">
                <div className="text-6xl">🔥</div>
                <div className="flex-1 text-center lg:text-left">
                  <h2 className="text-2xl lg:text-3xl font-bold mb-3 text-foreground">Active Streak!</h2>
                  <p className="text-lg text-foreground-muted mb-6">
                    {onChainStreak ? (
                      <>
                        Learning <span className="font-bold text-foreground">{currentStreak?.language || "Language"}</span> - {Number(onChainStreak.daysCompleted)}/{Number(onChainStreak.totalDays)} days completed
                      </>
                    ) : (
                      <>
                        Learning <span className="font-bold text-foreground">{currentStreak.language}</span> - {currentStreak.daysCompleted}/{currentStreak.totalDays} days completed
                      </>
                    )}
                  </p>
                  <Button onClick={handleContinueStreak} variant="success" size="lg">
                    Continue Lesson →
                  </Button>
                </div>
              </div>
            </Card>
          </motion.div>
        )}

        {/* Warning if trying to start new streak with active one */}
        {hasActiveStreak && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 px-4"
          >
            <Card className="bg-gradient-to-br from-[var(--accent-warning)]/20 to-[var(--accent-error)]/20 border-[var(--accent-warning)]/40 p-6">
              <p className="text-center text-lg text-foreground">
                ⚠️ You already have an active streak. Please complete it before starting a new one.
              </p>
            </Card>
          </motion.div>
        )}

        {/* Language Selection */}
        <div className="mb-12 px-4">
          <h2 className="text-3xl lg:text-4xl font-bold text-center mb-8 lg:mb-12 text-foreground">
            Choose Your Language
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 lg:gap-6 w-full">
            {languages.map((lang, index) => (
              <motion.div
                key={lang.code}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card
                  onClick={() => handleLanguageSelect(lang.name)}
                  className={`text-center h-full flex flex-col items-center justify-center min-h-[200px] lg:min-h-[240px] p-6 ${
                    selectedLanguage === lang.name
                      ? "bg-gradient-to-br from-[var(--accent-primary)]/20 to-[var(--accent-info)]/20 border-[var(--accent-primary)]/60"
                      : ""
                  }`}
                >
                  <div className="text-5xl lg:text-6xl mb-4">{lang.emoji}</div>
                  <h3 className="text-xl lg:text-2xl font-bold mb-2 text-foreground">{lang.name}</h3>
                  <p className="text-sm lg:text-base text-foreground-muted">
                    {lang.data.words.length} words
                  </p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>

        {/* CTA */}
        {selectedLanguage && !hasActiveStreak && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-center px-4"
          >
            <Card className="bg-gradient-to-r from-[var(--accent-primary)]/10 to-[var(--accent-info)]/10 border-[var(--accent-primary)]/40 p-8 w-full max-w-2xl">
              <div className="text-center">
                <h3 className="text-2xl lg:text-3xl font-bold mb-6 text-foreground">
                  Ready to learn {selectedLanguage}?
                </h3>
                <Button onClick={handleStartStreak} variant="primary" size="lg">
                  Start Streak →
                </Button>
              </div>
            </Card>
          </motion.div>
        )}
      </main>
    </div>
  );
}
