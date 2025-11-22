"use client";

import { translate, getLanguageCode } from "./translate";

export interface Word {
  word: string;
  translation: string;
  phonetic?: string;
  examples?: string[];
  learnedAt?: number;
}

const WORDS_PER_DAY = 10;

/**
 * Fetch words for today from API and store locally
 */
export const fetchTodaysWords = async (
  language: string,
  count: number = WORDS_PER_DAY
): Promise<Word[]> => {
  const today = new Date().toDateString();
  const storageKey = `words-${language}-${today}`;
  
  // Check if words already fetched today
  const stored = localStorage.getItem(storageKey);
  if (stored) {
    return JSON.parse(stored);
  }

  // Fetch base words from local data
  const baseWords = await getBaseWords(language);
  
  // Select random words for today
  const shuffled = [...baseWords].sort(() => Math.random() - 0.5);
  const selectedWords = shuffled.slice(0, count);
  
  // Enhance with API translations if needed
  const enhancedWords = await Promise.all(
    selectedWords.map(async (word) => {
      // If translation is missing, fetch from API
      if (!word.translation) {
        try {
          const translation = await translate(
            word.word,
            getLanguageCode(language),
            "en"
          );
          return { ...word, translation };
        } catch (error) {
          console.error("Translation error:", error);
          return word;
        }
      }
      return word;
    })
  );

  // Store for today
  const wordsWithDate = enhancedWords.map((w) => ({
    ...w,
    learnedAt: Date.now(),
  }));
  
  localStorage.setItem(storageKey, JSON.stringify(wordsWithDate));
  
  return wordsWithDate;
};

/**
 * Get base words from local data files
 */
const getBaseWords = async (language: string): Promise<Word[]> => {
  try {
    const languageMap: Record<string, () => Promise<any>> = {
      Spanish: () => import("@/lib/data/spanish.json"),
      French: () => import("@/lib/data/french.json"),
      German: () => import("@/lib/data/german.json"),
      Italian: () => import("@/lib/data/italian.json"),
      Portuguese: () => import("@/lib/data/portuguese.json"),
      Japanese: () => import("@/lib/data/japanese.json"),
    };

    const importFn = languageMap[language];
    if (importFn) {
      const data = await importFn();
      return data.default.words || data.words || [];
    }
    return [];
  } catch (error) {
    console.error("Error loading base words:", error);
    return [];
  }
};

/**
 * Get today's words for a language
 */
export const getTodaysWords = (language: string): Word[] => {
  const today = new Date().toDateString();
  const storageKey = `words-${language}-${today}`;
  const stored = localStorage.getItem(storageKey);
  return stored ? JSON.parse(stored) : [];
};

/**
 * Save word to flashcards
 */
export const saveToFlashcards = (word: Word, language: string) => {
  const flashcardsKey = `flashcards-${language}`;
  const existing = localStorage.getItem(flashcardsKey);
  const flashcards: Word[] = existing ? JSON.parse(existing) : [];
  
  // Check if word already exists
  const exists = flashcards.some((w) => w.word === word.word);
  if (!exists) {
    flashcards.push({ ...word, learnedAt: Date.now() });
    localStorage.setItem(flashcardsKey, JSON.stringify(flashcards));
  }
};

/**
 * Get all flashcards for a language
 */
export const getFlashcards = (language: string): Word[] => {
  const flashcardsKey = `flashcards-${language}`;
  const stored = localStorage.getItem(flashcardsKey);
  return stored ? JSON.parse(stored) : [];
};

