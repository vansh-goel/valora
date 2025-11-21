"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Nav } from "@/components/layout/Nav";
import { Character } from "@/components/characters/Character";
import { useStore } from "@/lib/store/useStore";
import { useRouter } from "next/navigation";
import spanishData from "@/lib/data/spanish.json";
import frenchData from "@/lib/data/french.json";

const languages = [
  { name: "Spanish", code: "es", data: spanishData, emoji: "🇪🇸" },
  { name: "French", code: "fr", data: frenchData, emoji: "🇫🇷" },
];

export default function Home() {
  const router = useRouter();
  const { setCurrentLanguage, currentStreak } = useStore();
  const [selectedLanguage, setSelectedLanguage] = useState<string | null>(null);

  const handleLanguageSelect = (language: string) => {
    setSelectedLanguage(language);
    setCurrentLanguage(language);
  };

  const handleStartStreak = () => {
    if (selectedLanguage) {
      router.push("/pledge");
    }
  };

  const handleContinueStreak = () => {
    if (currentStreak) {
      router.push("/lesson");
    }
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
          <div className="flex justify-center mb-4">
            <Character emotion="excited" size="lg" />
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 px-4">
            Learn Languages, Build Streaks
          </h1>
          <p className="text-base sm:text-lg text-foreground/70 max-w-2xl mx-auto px-4">
            Commit to daily learning sessions by staking USDC. Keep your streak
            and reclaim your deposit. Break it, and your pledge goes to consistent
            learners.
          </p>
        </motion.div>

        {currentStreak ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-8"
          >
            <Card className="p-6 bg-accent-yellow">
              <h2 className="text-2xl font-bold mb-2">Active Streak! 🔥</h2>
              <p className="mb-4">
                You're learning {currentStreak.language} for {currentStreak.totalDays} days.
                Completed {currentStreak.daysCompleted}/{currentStreak.totalDays} days.
              </p>
              <Button onClick={handleContinueStreak} variant="accent">
                Continue Today's Lesson
              </Button>
            </Card>
          </motion.div>
        ) : null}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-8">
          {languages.map((lang, index) => (
            <motion.div
              key={lang.code}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card
                onClick={() => handleLanguageSelect(lang.name)}
                className={`p-6 cursor-pointer ${
                  selectedLanguage === lang.name
                    ? "bg-accent-yellow"
                    : "bg-paper"
                }`}
              >
                <div className="text-4xl mb-3">{lang.emoji}</div>
                <h3 className="text-2xl font-bold mb-2">{lang.name}</h3>
                <p className="text-sm text-foreground/70">
                  {lang.data.words.length} words to learn
                </p>
              </Card>
            </motion.div>
          ))}
        </div>

        {selectedLanguage && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-center"
          >
            <Button onClick={handleStartStreak} variant="accent" size="lg">
              Start Streak with {selectedLanguage}
            </Button>
          </motion.div>
        )}
      </main>
    </div>
  );
}
