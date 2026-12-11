export const LANGUAGES = {
  en: 'en',
  es: 'es',
  ca: 'ca',
  gl: 'gl',
  eu: 'eu',
  fr: 'fr',
  de: 'de',
  pt: 'pt',
  it: 'it',
} as const;

export type LanguageId = keyof typeof LANGUAGES;

/** Month nouns are capitalised in these languages (e.g. German "Mär"). */
export const KEEP_MONTH_CASE_LANGUAGES: ReadonlySet<LanguageId> = new Set([LANGUAGES.de]);
