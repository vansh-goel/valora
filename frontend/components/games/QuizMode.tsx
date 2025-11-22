"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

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
    <div className="w-full mx-auto">
      <Card className="p-8 lg:p-12">
        <div className="text-center mb-10">
          <div className="text-xl text-foreground-muted mb-4">
            Question {currentIndex + 1} of {words.length}
          </div>
          <div className="w-full max-w-2xl mx-auto bg-[var(--card-border)] h-4 rounded-full overflow-hidden mb-4">
            <motion.div
              className="bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-error)] h-full rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${((currentIndex + 1) / words.length) * 100}%` }}
              transition={{ duration: 0.4 }}
            />
          </div>
          <div className="text-2xl font-bold text-foreground">Score: {score}/{words.length}</div>
        </div>

        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h2 className="text-5xl lg:text-6xl font-bold mb-12 text-foreground">
            What does "{currentWord.word}" mean?
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-4xl mx-auto">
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
                      variant={showFeedback && correct ? "success" : showFeedback && isSelected && !correct ? "error" : "outline"}
                      size="lg"
                      disabled={showResult}
                      className="w-full h-24 text-xl"
                    >
                      <div className="flex items-center justify-center gap-3">
                        {showFeedback && correct && <span className="text-2xl">✓</span>}
                        {showFeedback && isSelected && !correct && <span className="text-2xl">✗</span>}
                        <span>{option}</span>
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

