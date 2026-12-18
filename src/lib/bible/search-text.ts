/** Text matching shared by the search index and the highlighting of results. */

export const searchLimits = { queryMin: 2, queryMax: 100, pageSize: 20, terms: 8 } as const;

/** Lowercase, without apostrophes or accents: "God’s" → "gods". */
const normalizeWord = (word: string) =>
  word
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f'’]/g, "");

const wordPattern = /[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu;

export const words = (text: string) => (text.match(wordPattern) ?? []).map(normalizeWord);

/** " for god so loved ": spaces at both ends make whole-word checks cheap. */
export const normalizeText = (text: string) => ` ${words(text).join(" ")} `;

export type SearchQuery = {
  /** The query was in quotation marks: match the exact phrase only. */
  exact: boolean;
  words: string[];
};

export function parseSearch(value: unknown): { text: string; query: SearchQuery | null } {
  const raw = Array.isArray(value) ? value[0] : value;
  const text = typeof raw === "string" ? raw.replace(/\s+/g, " ").trim().slice(0, searchLimits.queryMax) : "";
  const exact = /^["“”].+["“”]$/.test(text);
  const list = words(text).slice(0, exact ? 30 : searchLimits.terms);
  const usable = list.join("").length >= searchLimits.queryMin;
  return { text, query: usable ? { exact, words: list } : null };
}

/**
 * Words of three letters or more also match longer forms ("love" finds
 * "loved"); shorter ones only match whole words.
 */
const needle = (word: string) => (word.length >= 3 ? ` ${word}` : ` ${word} `);

export function matches(normalized: string, query: SearchQuery) {
  if (query.exact) return normalized.includes(` ${query.words.join(" ")} `);
  return query.words.every((w) => normalized.includes(needle(w)));
}

export const hasPhrase = (normalized: string, query: SearchQuery) =>
  normalized.includes(` ${query.words.join(" ")}`);

export type Segment = { text: string; hit: boolean };

/** Split a verse into matching and other text, for highlighting. */
export function segments(text: string, query: SearchQuery): Segment[] {
  const tokens = [...text.matchAll(wordPattern)].map((m) => ({
    start: m.index,
    end: m.index + m[0].length,
    word: normalizeWord(m[0]),
  }));
  const hits: [number, number][] = [];
  if (query.exact) {
    const size = query.words.length;
    for (let i = 0; i + size <= tokens.length; i++) {
      if (query.words.every((w, j) => tokens[i + j].word === w)) {
        hits.push([tokens[i].start, tokens[i + size - 1].end]);
      }
    }
  } else {
    for (const t of tokens) {
      if (query.words.some((w) => (w.length >= 3 ? t.word.startsWith(w) : t.word === w))) hits.push([t.start, t.end]);
    }
  }
  const out: Segment[] = [];
  let at = 0;
  for (const [start, end] of hits) {
    if (start < at) continue;
    if (start > at) out.push({ text: text.slice(at, start), hit: false });
    out.push({ text: text.slice(start, end), hit: true });
    at = end;
  }
  if (at < text.length) out.push({ text: text.slice(at), hit: false });
  return out;
}
