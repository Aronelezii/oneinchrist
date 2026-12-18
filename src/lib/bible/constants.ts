import { defaultTranslationId, getTranslation } from "./translations";

/** Values shared with the database (checked against the migration by tests). */
export const highlightColors = ["yellow", "green", "blue", "pink", "purple"] as const;
export type HighlightColor = (typeof highlightColors)[number];

export const progressStatuses = ["read", "completed"] as const;
export type ProgressStatus = (typeof progressStatuses)[number];

export const readingThemes = ["light", "sepia", "dark"] as const;
export type ReadingTheme = (typeof readingThemes)[number];

export const bibleLimits = {
  noteTitle: 120,
  noteContent: 10_000,
  bookmarkLabel: 80,
  noteSearch: 100,
  pageSize: 20,
} as const;

export type ReaderPreferences = {
  translation: string;
  /** Steps, not pixels: sizes are defined in globals.css. */
  fontSize: number;
  lineSpacing: number;
  width: number;
  theme: ReadingTheme;
};

export const preferenceRange = {
  fontSize: { min: 0, max: 5 },
  lineSpacing: { min: 0, max: 2 },
  width: { min: 0, max: 2 },
} as const;

export const defaultPreferences: ReaderPreferences = {
  translation: defaultTranslationId,
  fontSize: 2,
  lineSpacing: 1,
  width: 1,
  theme: "light",
};

const step = (value: unknown, key: keyof typeof preferenceRange) =>
  Number.isInteger(value) &&
  (value as number) >= preferenceRange[key].min &&
  (value as number) <= preferenceRange[key].max
    ? (value as number)
    : defaultPreferences[key];

/** Turn anything (browser storage, a database row) into valid preferences. */
export function normalizePreferences(value: unknown): ReaderPreferences {
  const raw = (typeof value === "object" && value !== null ? value : {}) as Record<string, unknown>;
  return {
    translation: getTranslation(raw.translation)?.id ?? defaultPreferences.translation,
    fontSize: step(raw.fontSize, "fontSize"),
    lineSpacing: step(raw.lineSpacing, "lineSpacing"),
    width: step(raw.width, "width"),
    theme: readingThemes.includes(raw.theme as ReadingTheme) ? (raw.theme as ReadingTheme) : defaultPreferences.theme,
  };
}
