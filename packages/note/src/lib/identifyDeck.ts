export const LANGUAGE = {
  FRENCH: "French",
  CHINESE: "Chinese",
  SPANISH: "Spanish",
  ENGLISH: "English",
  GERMAN: "German",
  ITALIAN: "Italian",
  KOREAN: "Korean",
  JAPANESE: "Japanese",
} as const;

export type Language = (typeof LANGUAGE)[keyof typeof LANGUAGE];

// slug do arquivo no radianui
const LANGUAGE_FLAG: Record<Language, string> = {
  French: "france",
  Chinese: "china",
  Spanish: "spain",
  English: "united-kingdom", // ou "united-states", você escolhe
  German: "germany",
  Italian: "italy",
  Korean: "south-korea",
  Japanese: "japan",
};

export const flagUrl = (slug: string) =>
  `https://cdn.jsdelivr.net/npm/@radianui/flags@1.1.0/source/flags/${slug}.svg`;

interface DeckInfo {
  kanji: string;
  language: Language;
  flag: string;
}

export const LANGUAGES: Record<string, Language> = {
  フランス語: LANGUAGE.FRENCH,
  中国語: LANGUAGE.CHINESE,
  スペイン語: LANGUAGE.SPANISH,
  英語: LANGUAGE.ENGLISH,
  ドイツ語: LANGUAGE.GERMAN,
  イタリア語: LANGUAGE.ITALIAN,
  韓国語: LANGUAGE.KOREAN,
  日本語: LANGUAGE.JAPANESE,
};

export function identifyDeck(deck: string): DeckInfo | null {
  for (const part of deck.split("::")) {
    const kanji = part.replace(/^\s*\d+\.\s*/, "").trim();
    const language = LANGUAGES[kanji];

    if (language) {
      return { kanji, language, flag: LANGUAGE_FLAG[language] };
    }
  }

  return null;
}
