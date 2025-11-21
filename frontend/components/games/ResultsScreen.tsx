"use client";

import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useRouter } from "next/navigation";
import { triggerHaptic } from "@/lib/utils/farcaster";
import { useEffect } from "react";

interface ResultsScreenProps {
  score: number;
  totalWords: number;
  xpEarned: number;
  onContinue?: () => void;
}

export function ResultsScreen({ score, totalWords, xpEarned, onContinue }: ResultsScreenProps) {
  const router = useRouter();
  const percentage = Math.round((score / totalWords) * 100);
  const isPerfect = percentage === 100;

  // Trigger haptic feedback on results screen
  useEffect(() => {
    const triggerResultHaptic = async () => {
      if (isPerfect) {
        await triggerHaptic('success');
      } else if (percentage >= 80) {
        await triggerHaptic('medium');
      } else {
        await triggerHaptic('light');
      }
    };
    triggerResultHaptic();
  }, [isPerfect, percentage]);

  const handleContinue = () => {
    if (onContinue) {
      onContinue();
    } else {
      router.push("/");
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto px-4">
      <Card className="p-6 sm:p-8 bg-paper text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 10 }}
          className="text-8xl mb-6"
        >
          {isPerfect ? "🎉" : percentage >= 80 ? "✨" : "👍"}
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl sm:text-4xl font-bold mb-4"
        >
          {isPerfect
            ? "Perfect Score!"
            : percentage >= 80
            ? "Great Job!"
            : "Keep Learning!"}
        </motion.h2>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-6"
        >
          <div className="text-5xl sm:text-6xl font-bold mb-2">
            {score}/{totalWords}
          </div>
          <div className="text-xl text-foreground/70 mb-4">
            {percentage}% Correct
          </div>
          <div className="w-full bg-foreground/10 h-4 rounded-full mb-4">
            <motion.div
              className={`h-full rounded-full ${
                isPerfect
                  ? "bg-accent-green"
                  : percentage >= 80
                  ? "bg-accent-yellow"
                  : "bg-accent-rose"
              }`}
              initial={{ width: 0 }}
              animate={{ width: `${percentage}%` }}
              transition={{ duration: 1, delay: 0.3 }}
            />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-8"
        >
          <div className="text-2xl font-bold text-accent-yellow mb-2">
            +{xpEarned} XP
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Button onClick={handleContinue} variant="accent" size="lg">
            Continue
          </Button>
        </motion.div>
      </Card>
    </div>
  );
}

