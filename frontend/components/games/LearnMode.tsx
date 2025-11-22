"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { speak, getLanguageCode } from "@/lib/utils/tts";

interface Word {
  word: string;
  translation: string;
  phonetic?: string;
  examples?: string[];
}

interface LearnModeProps {
  words: Word[];
  language: string;
  onComplete: () => void;
}

export function LearnMode({ words, language, onComplete }: LearnModeProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showTranslation, setShowTranslation] = useState(false);
  const currentWord = words[currentIndex];

  // Guard clause: if no words or currentWord is undefined, show loading/empty state
  if (!words || words.length === 0 || !currentWord) {
    return (
      <div className="w-full max-w-5xl mx-auto">
        <Card>
          <div className="text-center py-12">
            <p className="text-2xl text-foreground-muted">No words available</p>
          </div>
        </Card>
      </div>
    );
  }

  const handleNext = () => {
    if (currentIndex < words.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setShowTranslation(false);
    } else {
      onComplete();
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setShowTranslation(false);
    }
  };

  const handleSpeak = () => {
    if (currentWord?.word) {
      speak(currentWord.word, getLanguageCode(language));
    }
  };

  return (
    <div className="w-full mx-auto">
      <Card className="p-8 lg:p-12">
        <div className="text-center mb-10">
          <div className="text-xl text-foreground-muted mb-4">
            Word {currentIndex + 1} of {words.length}
          </div>
          <div className="w-full max-w-2xl mx-auto bg-[var(--card-border)] h-4 rounded-full overflow-hidden">
            <motion.div
              className="bg-gradient-to-r from-[var(--accent-warning)] to-[var(--accent-pink)] h-full rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${((currentIndex + 1) / words.length) * 100}%` }}
              transition={{ duration: 0.4 }}
            />
          </div>
        </div>

        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-center mb-12"
        >
          <div className="text-8xl lg:text-9xl font-bold mb-6 text-foreground">
            {currentWord.word}
          </div>
          {currentWord.phonetic && (
            <div className="text-2xl text-foreground-muted mb-8">
              {currentWord.phonetic}
            </div>
          )}
          <Button
            onClick={handleSpeak}
            variant="secondary"
            size="md"
            className="mb-8"
          >
            🔊 Pronounce
          </Button>
          
          {showTranslation ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="text-5xl lg:text-6xl font-bold text-[var(--accent-primary)] mb-6">
                {currentWord.translation}
              </div>
              {currentWord.examples && currentWord.examples.length > 0 && (
                <div className="text-lg text-foreground-muted space-y-3 max-w-3xl mx-auto">
                  {currentWord.examples.map((example, idx) => (
                    <div key={idx} className="italic p-4 bg-[var(--accent-primary)]/5 rounded-xl">{example}</div>
                  ))}
                </div>
              )}
            </motion.div>
          ) : (
            <Button
              onClick={() => setShowTranslation(true)}
              variant="primary"
              size="lg"
            >
              Show Translation
            </Button>
          )}
        </motion.div>

        <div className="flex gap-6 justify-center">
          <Button
            onClick={handlePrevious}
            variant="outline"
            size="lg"
            disabled={currentIndex === 0}
          >
            ← Previous
          </Button>
          <Button
            onClick={handleNext}
            variant="primary"
            size="lg"
          >
            {currentIndex === words.length - 1 ? "Complete →" : "Next →"}
          </Button>
        </div>
      </Card>
    </div>
  );
}

