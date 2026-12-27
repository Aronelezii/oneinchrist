/**
 * Every language the platform supports or plans to support. Routing, metadata
 * and message loading all read from this list. docs/ARCHITECTURE.md
 * explains how to switch a language on.
 */
type LocaleDefinition = {
  /** BCP 47 code, also the URL prefix. */
  code: string;
  /** The language's own name for itself; never translated. */
  nativeName: string;
  dir: "ltr" | "rtl";
  /** Only enabled languages are routed and rendered. */
  enabled: boolean;
};

export const localeDefinitions = [
  { code: "en", nativeName: "English", dir: "ltr", enabled: true },
  { code: "sq", nativeName: "Shqip", dir: "ltr", enabled: false },
  { code: "sv", nativeName: "Svenska", dir: "ltr", enabled: false },
  { code: "de", nativeName: "Deutsch", dir: "ltr", enabled: false },
  { code: "es", nativeName: "Español", dir: "ltr", enabled: false },
  { code: "fr", nativeName: "Français", dir: "ltr", enabled: false },
] as const satisfies readonly LocaleDefinition[];

export type AppLocale = (typeof localeDefinitions)[number]["code"];

export const defaultLocale = "en" satisfies AppLocale;

export const activeLocales: AppLocale[] = localeDefinitions
  .filter((locale) => locale.enabled)
  .map((locale) => locale.code);

export function getLocaleDirection(code: AppLocale) {
  return localeDefinitions.find((locale) => locale.code === code)?.dir ?? "ltr";
}
