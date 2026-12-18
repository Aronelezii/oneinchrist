import type { Versification } from "./versification";

/**
 * Registry of Bible translations. A translation may only be added here with
 * `status: "active"` once its license has been checked and recorded; nothing
 * else is ever shown, searched or quoted. Keep it in step with the
 * bible_translations table (a test compares the two).
 *
 * Interface language and Bible translation are independent of each other.
 */
export type Translation = {
  id: string;
  name: string;
  abbreviation: string;
  /** BCP 47 language of the text. */
  languageCode: string;
  copyrightOwner: string | null;
  license: string;
  /** Shown wherever the text is shown or shared. */
  attribution: string;
  /** Which provider serves the text (see provider.ts). */
  provider: "bundled";
  sourceUrl: string;
  /** "worldwide", or the countries the license covers. */
  supportedRegions: string;
  /** Uses of the text the license allows. */
  permissions: { searchSnippets: boolean; copy: boolean; share: boolean };
  versification: Versification;
  status: "active" | "pending_license" | "withdrawn";
};

export const translations: readonly Translation[] = [
  {
    id: "web",
    name: "World English Bible",
    abbreviation: "WEB",
    languageCode: "en",
    copyrightOwner: null,
    license:
      "Public domain. The publisher dedicated the text to the public domain. “World English Bible” is a trademark of eBible.org and may only be used for faithful, unaltered copies.",
    attribution: "World English Bible (WEB), public domain.",
    provider: "bundled",
    sourceUrl: "https://ebible.org/web/",
    supportedRegions: "worldwide",
    permissions: { searchSnippets: true, copy: true, share: true },
    versification: "web",
    status: "active",
  },
];

export const defaultTranslationId = "web";

/** Languages we want a Bible in but have no cleared translation for yet. */
export const plannedTranslationLanguages = ["sq", "sv"] as const;

export const activeTranslations = translations.filter((t) => t.status === "active");

/** An available translation, or null. Never returns an uncleared one. */
export const getTranslation = (id: unknown) =>
  typeof id === "string" ? (activeTranslations.find((t) => t.id === id) ?? null) : null;

export const getDefaultTranslation = () => getTranslation(defaultTranslationId)!;

export const findTranslationByAbbreviation = (abbreviation: string) =>
  activeTranslations.find((t) => t.abbreviation.toLowerCase() === abbreviation.toLowerCase()) ?? null;
