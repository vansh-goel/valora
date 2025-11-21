"use client";

import { useState, useEffect } from "react";
import { useStore } from "@/lib/store/useStore";
import { Nav } from "@/components/layout/Nav";
import { LearnMode } from "@/components/games/LearnMode";
import { MatchMode } from "@/components/games/MatchMode";
import { QuizMode } from "@/components/games/QuizMode";
import { ResultsScreen } from "@/components/games/ResultsScreen";
import { useMarkDayComplete } from "@/lib/hooks/useFarcasterWallet";
import { triggerHaptic } from "@/lib/utils/farcaster";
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
    triggerHaptic("medium");
  };

  const handleMatchComplete = (score: number) => {
    setStage("quiz");
    setCurrentStage("quiz");
    triggerHaptic("success");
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
        await triggerHaptic("success");
      } catch (error) {
        console.error("Failed to mark day complete on-chain:", error);
        await triggerHaptic("error");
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
      <div className="min-h-screen bg-background">
        <Nav />
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loading />
        </div>
      </div>
    );
  }

  if (stage === "results") {
    return (
      <div className="min-h-screen bg-background">
        <Nav />
        <div className="container mx-auto px-4 py-8">
          <ResultsScreen
            score={quizScore}
            totalWords={words.length}
            xpEarned={quizScore * 10}
            onContinue={handleContinue}
          />
        </div>
      </div>
    );
  }

  if (stage === "learn") {
    return (
      <div className="min-h-screen bg-background">
        <Nav />
        <div className="container mx-auto px-4 py-8">
          <div className="mb-4 text-center">
            <div className="text-sm text-foreground/70 mb-2">Stage 1 of 3</div>
            <div className="w-full bg-foreground/10 h-2 rounded-full">
              <div className="bg-accent-yellow h-full rounded-full" style={{ width: "33%" }} />
            </div>
          </div>
          <LearnMode
            words={words}
            language={currentLanguage}
            onComplete={handleLearnComplete}
          />
        </div>
      </div>
    );
  }

  if (stage === "match") {
    return (
      <div className="min-h-screen bg-background">
        <Nav />
        <div className="container mx-auto px-4 py-8">
          <div className="mb-4 text-center">
            <div className="text-sm text-foreground/70 mb-2">Stage 2 of 3</div>
            <div className="w-full bg-foreground/10 h-2 rounded-full">
              <div className="bg-accent-blue h-full rounded-full" style={{ width: "66%" }} />
            </div>
          </div>
          <MatchMode words={words} onComplete={handleMatchComplete} />
        </div>
      </div>
    );
  }

  if (stage === "quiz") {
    return (
      <div className="min-h-screen bg-background">
        <Nav />
        <div className="container mx-auto px-4 py-8">
          <div className="mb-4 text-center">
            <div className="text-sm text-foreground/70 mb-2">Stage 3 of 3 - Final Test</div>
            <div className="w-full bg-foreground/10 h-2 rounded-full">
              <div className="bg-accent-rose h-full rounded-full" style={{ width: "100%" }} />
            </div>
          </div>
          <QuizMode words={words} onComplete={handleQuizComplete} />
        </div>
      </div>
    );
  }

  return null;
}
