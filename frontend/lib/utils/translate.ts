const LIBRETRANSLATE_API = "https://libretranslate.com/translate";

export interface TranslateResponse {
  translatedText: string;
}

export const translate = async (
  text: string,
  sourceLang: string = "en",
  targetLang: string = "es"
): Promise<string> => {
  try {
    const response = await fetch(LIBRETRANSLATE_API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        q: text,
        source: sourceLang,
        target: targetLang,
        format: "text",
      }),
    });

    if (!response.ok) {
      throw new Error("Translation failed");
    }

    const data: TranslateResponse = await response.json();
    return data.translatedText;
  } catch (error) {
    console.error("Translation error:", error);
    return text; // Fallback to original text
  }
};

export const getLanguageCode = (language: string): string => {
  const langMap: Record<string, string> = {
    Spanish: "es",
    French: "fr",
    German: "de",
    Italian: "it",
    Portuguese: "pt",
    Japanese: "ja",
    English: "en",
  };
  return langMap[language] || "en";
};
