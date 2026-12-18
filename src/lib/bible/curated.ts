import type { BookId } from "./books";

/**
 * Editorial choices for the Bible pages. Only references are listed here;
 * the words of Scripture always come from the translation itself.
 */
export const popularBooks: readonly BookId[] = ["PSA", "JHN", "PRO", "GEN", "MAT", "ROM", "PHP", "JAS"];

/** Quoted in full on the Bible home page. */
export const featuredPassages = ["MAT.11.28-30", "PSA.46.10", "ROM.8.38-39"] as const;

/** Well-known passages, linked by name (Bible.popular.items.<key>). */
export const popularPassages = [
  { key: "creation", book: "GEN", chapter: 1, verse: null },
  { key: "tenCommandments", book: "EXO", chapter: 20, verse: null },
  { key: "shepherd", book: "PSA", chapter: 23, verse: null },
  { key: "sermon", book: "MAT", chapter: 5, verse: null },
  { key: "lordsPrayer", book: "MAT", chapter: 6, verse: 9 },
  { key: "birth", book: "LUK", chapter: 2, verse: null },
  { key: "prodigal", book: "LUK", chapter: 15, verse: 11 },
  { key: "love", book: "1CO", chapter: 13, verse: null },
  { key: "fruit", book: "GAL", chapter: 5, verse: 22 },
] as const satisfies readonly { key: string; book: BookId; chapter: number; verse: number | null }[];

/** Verses by theme (Bible.collections.items.<key>). */
export const collections = [
  { key: "hope", passages: ["ROM.15.13", "LAM.3.22-23", "JER.29.11", "1PE.1.3", "PSA.42.11"] },
  { key: "peace", passages: ["JHN.14.27", "PHP.4.6-7", "ISA.26.3-4", "COL.3.15", "PSA.4.8"] },
  { key: "forgiveness", passages: ["1JN.1.9", "PSA.103.11-12", "ISA.1.18", "EPH.4.32", "ACT.3.19"] },
  { key: "courage", passages: ["JOS.1.9", "ISA.41.10", "PSA.27.1", "DEU.31.6", "2TI.1.7"] },
  { key: "love", passages: ["1JN.4.9-10", "ROM.5.8", "1CO.13.4-7", "JHN.15.12-13", "ZEP.3.17"] },
  { key: "prayer", passages: ["MAT.7.7-8", "1TH.5.16-18", "PSA.145.18", "ROM.8.26", "JAS.5.16"] },
] as const;
