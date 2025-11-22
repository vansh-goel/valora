"use client";

import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useRouter } from "next/navigation";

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

  const handleContinue = () => {
    if (onContinue) {
      onContinue();
    } else {
      router.push("/");
    }
  };

  return (
    <div className="w-full mx-auto">
      <Card className="text-center p-8 lg:p-12">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 10 }}
          className="text-9xl lg:text-[12rem] mb-8"
        >
          {isPerfect ? "🎉" : percentage >= 80 ? "✨" : "👍"}
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl lg:text-6xl font-bold mb-8 text-foreground"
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
          className="mb-10"
        >
          <div className="text-7xl lg:text-8xl font-bold mb-4 text-foreground">
            {score}/{totalWords}
          </div>
          <div className="text-3xl text-foreground-muted mb-8">
            {percentage}% Correct
          </div>
          <div className="w-full max-w-2xl mx-auto bg-[var(--card-border)] h-6 rounded-full overflow-hidden">
            <motion.div
              className={`h-full rounded-full ${
                isPerfect
                  ? "bg-gradient-to-r from-[var(--accent-success)] to-[var(--accent-secondary)]"
                  : percentage >= 80
                  ? "bg-gradient-to-r from-[var(--accent-warning)] to-[var(--accent-pink)]"
                  : "bg-gradient-to-r from-[var(--accent-error)] to-[var(--accent-pink)]"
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
          className="mb-10"
        >
          <div className="text-4xl font-bold text-[var(--accent-warning)] mb-2">
            +{xpEarned} XP
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Button onClick={handleContinue} variant="primary" size="lg">
            Continue →
          </Button>
        </motion.div>
      </Card>
    </div>
  );
}

