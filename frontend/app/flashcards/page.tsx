"use client";

import { useState, useEffect } from "react";
import { useStore } from "@/lib/store/useStore";
import { Nav } from "@/components/layout/Nav";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { getFlashcards, type Word } from "@/lib/utils/words";
import { speak, getLanguageCode } from "@/lib/utils/tts";
import { motion, AnimatePresence } from "framer-motion";

export default function FlashcardsPage() {
  const { currentLanguage } = useStore();
  const [flashcards, setFlashcards] = useState<Word[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showTranslation, setShowTranslation] = useState(false);
  const [language, setLanguage] = useState<string>("");

  useEffect(() => {
    const lang = currentLanguage || "Spanish";
    setLanguage(lang);
    const cards = getFlashcards(lang);
    setFlashcards(cards);
    setCurrentIndex(0);
    setShowTranslation(false);
  }, [currentLanguage]);

  if (!language || flashcards.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <Nav />
        <main className="max-w-4xl mx-auto px-4 py-8 sm:py-12">
          <Card className="p-6 text-center">
            <p className="text-lg">No flashcards yet. Complete lessons to build your collection!</p>
          </Card>
        </main>
      </div>
    );
  }

  const currentCard = flashcards[currentIndex];
  const handleNext = () => {
    if (currentIndex < flashcards.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setShowTranslation(false);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setShowTranslation(false);
    }
  };

  const handleSpeak = () => {
    speak(currentCard.word, getLanguageCode(language));
  };

  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <main className="max-w-2xl mx-auto px-4 py-8 sm:py-12">
        <div className="text-center mb-6">
          <h1 className="text-3xl sm:text-4xl font-bold mb-2">Flashcards</h1>
          <p className="text-foreground/70">
            {language} • {flashcards.length} words
          </p>
          <p className="text-sm text-foreground/60 mt-2">
            Card {currentIndex + 1} of {flashcards.length}
          </p>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <Card className="p-8 sm:p-12 min-h-[300px] flex flex-col items-center justify-center">
              <div className="text-5xl sm:text-6xl font-bold mb-6 text-center">
                {currentCard.word}
              </div>
              
              {currentCard.phonetic && (
                <div className="text-lg text-foreground/60 mb-4">
                  {currentCard.phonetic}
                </div>
              )}

              <Button
                onClick={handleSpeak}
                variant="secondary"
                size="sm"
                className="mb-6"
              >
                🔊 Pronounce
              </Button>

              {showTranslation ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center"
                >
                  <div className="text-3xl sm:text-4xl font-bold text-accent-rose mb-4">
                    {currentCard.translation}
                  </div>
                  {currentCard.examples && currentCard.examples.length > 0 && (
                    <div className="text-sm text-foreground/70 space-y-2">
                      {currentCard.examples.map((example, idx) => (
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
            </Card>
          </motion.div>
        </AnimatePresence>

        <div className="flex gap-4 justify-center mt-6">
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
            disabled={currentIndex === flashcards.length - 1}
          >
            Next →
          </Button>
        </div>
      </main>
    </div>
  );
}

