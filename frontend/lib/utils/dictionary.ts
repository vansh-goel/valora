const DICTIONARY_API = "https://api.dictionaryapi.dev/api/v2/entries/en";

export interface DictionaryEntry {
  word: string;
  phonetic?: string;
  meanings: Array<{
    partOfSpeech: string;
    definitions: Array<{
      definition: string;
      example?: string;
    }>;
  }>;
}

export const getWordDefinition = async (
  word: string
): Promise<DictionaryEntry | null> => {
  try {
    const response = await fetch(`${DICTIONARY_API}/${word}`);
    if (!response.ok) {
      return null;
    }
    const data: DictionaryEntry[] = await response.json();
    return data[0] || null;
  } catch (error) {
    console.error("Dictionary API error:", error);
    return null;
  }
};

