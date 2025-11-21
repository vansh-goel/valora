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
    speak(currentWord.word, getLanguageCode(language));
  };

  return (
    <div className="w-full max-w-2xl mx-auto px-4">
      <Card className="p-6 sm:p-8 bg-paper">
        <div className="text-center mb-6">
          <div className="text-sm text-foreground/70 mb-2">
            Word {currentIndex + 1} of {words.length}
          </div>
          <div className="w-full bg-foreground/10 h-2 rounded-full mb-6">
            <motion.div
              className="bg-accent-yellow h-full rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${((currentIndex + 1) / words.length) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-center mb-8"
        >
          <div className="text-6xl sm:text-7xl font-bold mb-4">
            {currentWord.word}
          </div>
          {currentWord.phonetic && (
            <div className="text-lg text-foreground/60 mb-4">
              {currentWord.phonetic}
            </div>
          )}
          <Button
            onClick={handleSpeak}
            variant="secondary"
            size="sm"
            className="mb-4"
          >
            🔊 Pronounce
          </Button>
          
          {showTranslation ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="text-3xl sm:text-4xl font-bold text-accent-rose mb-4">
                {currentWord.translation}
              </div>
              {currentWord.examples && currentWord.examples.length > 0 && (
                <div className="text-sm text-foreground/70 space-y-2">
                  {currentWord.examples.map((example, idx) => (
                    <div key={idx} className="italic">{example}</div>
                  ))}
                </div>
              )}
            </motion.div>
          ) : (
            <Button
              onClick={() => setShowTranslation(true)}
              variant="accent"
              size="md"
            >
              Show Translation
            </Button>
          )}
        </motion.div>

        <div className="flex gap-4 justify-center">
          <Button
            onClick={handlePrevious}
            variant="secondary"
            disabled={currentIndex === 0}
          >
            ← Previous
          </Button>
          <Button
            onClick={handleNext}
            variant="accent"
          >
            {currentIndex === words.length - 1 ? "Complete" : "Next →"}
          </Button>
        </div>
      </Card>
    </div>
  );
}

