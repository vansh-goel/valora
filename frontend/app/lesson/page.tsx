"use client";

import { useState, useEffect } from "react";
import { useStore } from "@/lib/store/useStore";
import { Nav } from "@/components/layout/Nav";
import { LearnMode } from "@/components/games/LearnMode";
import { MatchMode } from "@/components/games/MatchMode";
import { QuizMode } from "@/components/games/QuizMode";
import { ResultsScreen } from "@/components/games/ResultsScreen";
import { useMarkDayComplete } from "@/lib/hooks/useContract";
import { fetchTodaysWords, getTodaysWords, saveToFlashcards, type Word } from "@/lib/utils/words";
import { useRouter } from "next/navigation";
import { Loading } from "@/components/ui/Loading";

type Stage = "learn" | "match" | "quiz" | "results" | "loading";

export default function LessonPage() {
  const router = useRouter();
  const { 
    currentLanguage, 
    currentStreak, 
    setCurrentStage,
    markDayComplete,
    addXP,
    addPoints,
  } = useStore();
  const [stage, setStage] = useState<Stage>("loading");
  const [words, setWords] = useState<Word[]>([]);
  const [quizScore, setQuizScore] = useState(0);
  const [isLoadingWords, setIsLoadingWords] = useState(true);

  const { markDayComplete: markDayCompleteOnChain } = useMarkDayComplete();

  useEffect(() => {
    if (!currentLanguage) {
      router.push("/");
      return;
    }

    const loadWords = async () => {
      setIsLoadingWords(true);
      try {
        // Check if words already exist for today
        let todaysWords = getTodaysWords(currentLanguage);
        
        // If no words for today, fetch new ones
        if (todaysWords.length === 0) {
          todaysWords = await fetchTodaysWords(currentLanguage);
        }
        
        setWords(todaysWords);
        setStage("learn");
        setCurrentStage("learn");
      } catch (error) {
        console.error("Error loading words:", error);
      } finally {
        setIsLoadingWords(false);
      }
    };

    loadWords();
  }, [currentLanguage, router, setCurrentStage]);

  const handleLearnComplete = () => {
    setStage("match");
    setCurrentStage("match");
  };

  const handleMatchComplete = (score: number) => {
    setStage("quiz");
    setCurrentStage("quiz");
  };

  const handleQuizComplete = async (score: number) => {
    setQuizScore(score);
    const percentage = (score / words.length) * 100;
    
    // Calculate points: 10 per word, bonus for perfect score
    const basePoints = score * 10;
    const bonusPoints = percentage === 100 ? 50 : percentage >= 80 ? 25 : 0;
    const totalPoints = basePoints + bonusPoints;
    
    // Save words to flashcards
    words.forEach((word) => {
      saveToFlashcards(word, currentLanguage!);
    });
    
    // Add XP and points
    addXP(totalPoints);
    addPoints(totalPoints);
    
    // Mark day complete locally
    markDayComplete(currentLanguage!, totalPoints, words.length);
    
    // Mark day complete on-chain if score is good enough (80%+) and streak exists
    if (percentage >= 80 && currentStreak) {
      try {
        await markDayCompleteOnChain();
      } catch (error) {
        console.error("Failed to mark day complete on-chain:", error);
      }
    }
    
    setStage("results");
    setCurrentStage(null);
  };

  const handleContinue = async () => {
    // Fetch new words for next day
    if (currentLanguage) {
      setIsLoadingWords(true);
      try {
        const newWords = await fetchTodaysWords(currentLanguage);
        setWords(newWords);
        setStage("learn");
        setCurrentStage("learn");
        setQuizScore(0);
      } catch (error) {
        console.error("Error loading new words:", error);
      } finally {
        setIsLoadingWords(false);
      }
    }
  };

  if (!currentLanguage || isLoadingWords) {
    return (
      <div className="min-h-screen flex flex-col">
        <Nav />
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loading />
        </div>
      </div>
    );
  }

  if (stage === "results") {
    return (
      <div className="min-h-screen flex flex-col">
        <Nav />
        <div className="container flex-1 w-full py-8 lg:py-12 mx-auto px-4">
          <div className="w-full max-w-5xl mx-auto">
            <ResultsScreen
              score={quizScore}
              totalWords={words.length}
              xpEarned={quizScore * 10}
              onContinue={handleContinue}
            />
          </div>
        </div>
      </div>
    );
  }

  if (stage === "learn") {
    return (
      <div className="min-h-screen flex flex-col">
        <Nav />
        <div className="container flex-1 w-full py-8 lg:py-12 mx-auto px-4">
          <div className="w-full max-w-5xl mx-auto">
            <div className="mb-8 text-center">
              <div className="text-xl text-foreground-muted mb-4">Stage 1 of 3 - Learn</div>
              <div className="w-full max-w-2xl mx-auto bg-[var(--card-border)] h-4 rounded-full overflow-hidden">
                <div className="bg-gradient-to-r from-[var(--accent-warning)] to-[var(--accent-pink)] h-full rounded-full" style={{ width: "33%" }} />
              </div>
            </div>
            <LearnMode
              words={words}
              language={currentLanguage}
              onComplete={handleLearnComplete}
            />
          </div>
        </div>
      </div>
    );
  }

  if (stage === "match") {
    return (
      <div className="min-h-screen flex flex-col">
        <Nav />
        <div className="container flex-1 w-full py-8 lg:py-12 mx-auto px-4">
          <div className="w-full max-w-5xl mx-auto">
            <div className="mb-8 text-center">
              <div className="text-xl text-foreground-muted mb-4">Stage 2 of 3 - Match</div>
              <div className="w-full max-w-2xl mx-auto bg-[var(--card-border)] h-4 rounded-full overflow-hidden">
                <div className="bg-gradient-to-r from-[var(--accent-info)] to-[var(--accent-blue)] h-full rounded-full" style={{ width: "66%" }} />
              </div>
            </div>
            <MatchMode words={words} onComplete={handleMatchComplete} />
          </div>
        </div>
      </div>
    );
  }

  if (stage === "quiz") {
    return (
      <div className="min-h-screen flex flex-col">
        <Nav />
        <div className="container flex-1 w-full py-8 lg:py-12 mx-auto px-4">
          <div className="w-full max-w-5xl mx-auto">
            <div className="mb-8 text-center">
              <div className="text-xl text-foreground-muted mb-4">Stage 3 of 3 - Final Test</div>
              <div className="w-full max-w-2xl mx-auto bg-[var(--card-border)] h-4 rounded-full overflow-hidden">
                <div className="bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-error)] h-full rounded-full" style={{ width: "100%" }} />
              </div>
            </div>
            <QuizMode words={words} onComplete={handleQuizComplete} />
          </div>
        </div>
      </div>
    );
  }

  return null;
}
