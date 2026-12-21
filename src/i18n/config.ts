/**
 * Central locale registry.
 *
 * To activate a language: translate `src/messages/<code>.json` completely,
 * then set `enabled: true` below. Until then a file may be partial; missing
 * keys fall back to English (see request.ts). Albanian (sq) and Swedish (sv)
 * already cover sign-in, registration and validation messages. Nothing else needs to change — routing,
 * the language selector, sitemap and metadata all read from this list.
 */
export type LocaleDefinition = {
  /** BCP 47 language code, also used as the URL prefix. */
  code: string;
  /** Language name written in that language (never translated). */
  nativeName: string;
  /** Text direction, for future right-to-left languages. */
  dir: "ltr" | "rtl";
  /** Only enabled locales are routed, rendered and listed in the sitemap. */
  enabled: boolean;
};

export const localeDefinitions = [
  { code: "en", nativeName: "English", dir: "ltr", enabled: true },
  { code: "sq", nativeName: "Shqip", dir: "ltr", enabled: false },
  { code: "sv", nativeName: "Svenska", dir: "ltr", enabled: false },
  { code: "de", nativeName: "Deutsch", dir: "ltr", enabled: false },
  { code: "es", nativeName: "Español", dir: "ltr", enabled: false },
  { code: "fr", nativeName: "Français", dir: "ltr", enabled: false },
  { code: "pt", nativeName: "Português", dir: "ltr", enabled: false },
] as const satisfies readonly LocaleDefinition[];

export const defaultLocale = "en";

/** Locales that are live in this release. */
export const activeLocales = localeDefinitions
  .filter((l) => l.enabled)
  .map((l) => l.code);

/** Locales planned for later releases (shown as "coming soon"). */
export const plannedLocales = localeDefinitions.filter((l) => !l.enabled);

export function getLocaleDefinition(code: string) {
  return localeDefinitions.find((l) => l.code === code);
}

/**
 * Every language a member can choose as their preferred language, including
 * planned ones. Must match public.supported_languages() in the migrations.
 */
export const availableLanguageCodes = localeDefinitions.map((l) => l.code);
