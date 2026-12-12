import type { VerseKey } from "@/components/shared/scripture-quote";

/** Sections of the Discover Jesus guide, in reading order, with URL anchors. */
export const discoverSections = [
  { key: "who", slug: "who-is-jesus" },
  { key: "why", slug: "why-did-jesus-come" },
  { key: "sin", slug: "what-is-sin" },
  { key: "salvation", slug: "what-is-salvation" },
  { key: "death", slug: "why-did-jesus-die" },
  { key: "resurrection", slug: "why-the-resurrection-matters" },
  { key: "follow", slug: "following-jesus" },
  { key: "begin", slug: "how-to-begin" },
] as const;

export type DiscoverSectionKey = (typeof discoverSections)[number]["key"];

/** Verified Scripture shown alongside each section (see messages `Scripture`). */
export const discoverScripture: Partial<Record<DiscoverSectionKey, VerseKey>> = {
  who: "john3_16",
  why: "luke19_10",
  sin: "romans3_23",
  salvation: "ephesians2_8_9",
  death: "romans5_8",
  resurrection: "corinthians15_3_4",
  follow: "matthew11_28",
  begin: "romans10_9",
};

export const discoverAnchors = {
  gospel: "the-gospel",
  reflection: "reflect",
  prayer: "prayer",
  nextSteps: "next-steps",
} as const;

/** Homepage questions and where each one is answered. */
export const homeQuestions = [
  { key: "who", anchor: "who-is-jesus" },
  { key: "why", anchor: "why-did-jesus-come" },
  { key: "gospel", anchor: discoverAnchors.gospel },
  { key: "salvation", anchor: "what-is-salvation" },
  { key: "begin", anchor: "how-to-begin" },
] as const;
