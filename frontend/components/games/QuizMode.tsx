"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { triggerHaptic } from "@/lib/utils/farcaster";

interface Word {
  word: string;
  translation: string;
}

interface QuizModeProps {
  words: Word[];
  onComplete: (score: number) => void;
}

export function QuizMode({ words, onComplete }: QuizModeProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [options, setOptions] = useState<string[]>([]);

  const currentWord = words[currentIndex];

  useEffect(() => {
    // Generate 4 options: 1 correct + 3 random
    const correctAnswer = currentWord.translation;
    const wrongAnswers = words
      .filter((w) => w.translation !== correctAnswer)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map((w) => w.translation);
    
    const allOptions = [correctAnswer, ...wrongAnswers].sort(
      () => Math.random() - 0.5
    );
    setOptions(allOptions);
    setSelectedAnswer(null);
    setShowResult(false);
  }, [currentIndex, currentWord, words]);

  const handleAnswer = async (answer: string) => {
    if (showResult) return;
    
    setSelectedAnswer(answer);
    setShowResult(true);
    
    const isCorrect = answer === currentWord.translation;
    
    // Trigger haptic feedback based on answer
    if (isCorrect) {
      await triggerHaptic('success');
    } else {
      await triggerHaptic('error');
    }
    
    if (isCorrect) {
      setScore((prev) => prev + 1);
    }

    setTimeout(() => {
      if (currentIndex < words.length - 1) {
        setCurrentIndex((prev) => prev + 1);
      } else {
        onComplete(score + (isCorrect ? 1 : 0));
      }
    }, 1500);
  };

  const isCorrect = (option: string) => {
    return option === currentWord.translation;
  };

  return (
    <div className="w-full max-w-2xl mx-auto px-4">
      <Card className="p-6 sm:p-8 bg-paper">
        <div className="text-center mb-6">
          <div className="text-sm text-foreground/70 mb-2">
            Question {currentIndex + 1} of {words.length}
          </div>
          <div className="w-full bg-foreground/10 h-2 rounded-full mb-4">
            <motion.div
              className="bg-accent-yellow h-full rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${((currentIndex + 1) / words.length) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
          <div className="text-sm text-foreground/70">Score: {score}/{words.length}</div>
        </div>

        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h2 className="text-3xl sm:text-4xl font-bold mb-6">
            What does "{currentWord.word}" mean?
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <AnimatePresence mode="wait">
              {options.map((option, idx) => {
                const isSelected = selectedAnswer === option;
                const correct = isCorrect(option);
                const showFeedback = showResult;

                return (
                  <motion.div
                    key={`${currentIndex}-${idx}`}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                  >
                    <Button
                      onClick={() => handleAnswer(option)}
                      variant={showFeedback && correct ? "accent" : "secondary"}
                      size="lg"
                      disabled={showResult}
                      className={`w-full h-20 ${
                        showFeedback && isSelected && !correct
                          ? "bg-red-500"
                          : ""
                      } ${
                        showFeedback && correct
                          ? "bg-accent-green"
                          : ""
                      }`}
                    >
                      <div className="flex items-center justify-center gap-2">
                        {showFeedback && correct && "✓ "}
                        {showFeedback && isSelected && !correct && "✗ "}
                        {option}
                      </div>
                    </Button>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </motion.div>
      </Card>
    </div>
  );
}

