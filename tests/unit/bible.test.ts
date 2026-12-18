import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { adjacentChapter, bookGroups, books, booksIn, getBook, getBookBySlug, groupsIn, parseChapter, verseCount } from "@/lib/bible/books";
import { defaultPreferences, normalizePreferences } from "@/lib/bible/constants";
import { dateIn, dailyVerseTimeZone, getDailyVerse } from "@/lib/bible/daily";
import { dailyVerseRefs } from "@/lib/bible/daily-verses";
import { chapterVerses, getBookText, getChapter, getPassageText, getVerseCounts } from "@/lib/bible/provider";
import {
  decodePassage,
  encodePassage,
  formatReference,
  parseReference,
  passagePath,
  translationInReference,
} from "@/lib/bible/reference";
import { searchScripture } from "@/lib/bible/search";
import { parseSearch, searchLimits, segments } from "@/lib/bible/search-text";
import { activeTranslations, getDefaultTranslation, getTranslation, translations } from "@/lib/bible/translations";
import { noteTextSchema, pageParam, preferencesSchema, verseSchema } from "@/lib/bible/validation";
import { fromReference, referenceChapters, toReference } from "@/lib/bible/versification";
import messages from "@/messages/en.json";

const web = getDefaultTranslation();

describe("canon", () => {
  it("has the 66 books in order, 39 and 27", () => {
    expect(books).toHaveLength(66);
    expect(booksIn("old")).toHaveLength(39);
    expect(booksIn("new")).toHaveLength(27);
    expect(books.map((b) => b.order)).toEqual(Array.from({ length: 66 }, (_, i) => i + 1));
    expect([books[0], books[38], books[39], books[65]].map((b) => b.id)).toEqual(["GEN", "MAL", "MAT", "REV"]);
  });

  it("has 1,189 chapters and 31,102 verses", () => {
    expect(books.reduce((n, b) => n + b.chapters, 0)).toBe(1189);
    let verses = 0;
    for (const b of books) for (let c = 1; c <= b.chapters; c++) verses += verseCount(b.id, c);
    expect(verses).toBe(31102);
  });

  it("places every book in exactly one group", () => {
    const grouped = [...groupsIn("old"), ...groupsIn("new")].flatMap((g) => g.books.map((b) => b.id));
    expect(grouped).toEqual(books.map((b) => b.id));
    for (const { key } of bookGroups) expect(messages.Bible.books.groups).toHaveProperty(key);
  });

  it("has unique slugs and an English name for every book", () => {
    expect(new Set(books.map((b) => b.slug)).size).toBe(66);
    for (const b of books) expect(messages.BibleBooks.names).toHaveProperty(b.id);
    expect(getBookBySlug("john")?.id).toBe("JHN");
    expect(getBookBySlug("../secret")).toBeNull();
  });

  it("validates chapters from addresses", () => {
    const john = getBook("JHN");
    expect(parseChapter(john, "21")).toBe(21);
    for (const bad of ["22", "0", "03", "-1", "1e1", "3.5", "", "abc"]) expect(parseChapter(john, bad)).toBeNull();
  });

  it("moves between chapters across books and stops at both ends", () => {
    expect(adjacentChapter(getBook("MAL"), 4, 1)).toMatchObject({ book: { id: "MAT" }, chapter: 1 });
    expect(adjacentChapter(getBook("MAT"), 1, -1)).toMatchObject({ book: { id: "MAL" }, chapter: 4 });
    expect(adjacentChapter(getBook("GEN"), 1, -1)).toBeNull();
    expect(adjacentChapter(getBook("REV"), 22, 1)).toBeNull();
  });
});

describe("bundled World English Bible", () => {
  it("has every chapter, and matches the canon through the versification map", () => {
    for (const b of books) {
      const counts = getVerseCounts(web, b.id);
      const text = getBookText(web, b.id);
      expect(counts).toHaveLength(b.chapters);
      expect(text.chapters.map((c) => c.n)).toEqual(counts.map((_, i) => i + 1));
      counts.forEach((last, i) => {
        for (let verse = 1; verse <= last; verse++) {
          const ref = toReference(web.versification, b.id, { chapter: i + 1, verse });
          expect(ref.verse, `${b.id} ${i + 1}:${verse}`).toBeLessThanOrEqual(verseCount(b.id, ref.chapter));
        }
      });
    }
  });

  it("only lacks the verses the publisher leaves out", () => {
    const missing: string[] = [];
    for (const b of books) {
      for (let chapter = 1; chapter <= b.chapters; chapter++) {
        const present = chapterVerses(getChapter(web, b.id, chapter));
        for (const text of present.values()) expect(text.trim()).not.toBe("");
        for (let verse = 1; verse <= verseCount(b.id, chapter); verse++) {
          const at = fromReference(web.versification, b.id, { chapter, verse });
          if (at.chapter === chapter && !present.has(verse)) missing.push(`${b.id} ${chapter}:${verse}`);
        }
      }
    }
    expect(missing).toEqual(["LUK 17:36", "ACT 8:37", "ACT 15:34", "ACT 24:7"]);
  });

  it("contains no leftover markup", () => {
    for (const b of books) expect(JSON.stringify(getBookText(web, b.id))).not.toMatch(/\\\\|\|strong|[¶<>]/);
  });

  it("agrees with every quotation used on the site", () => {
    const plain = (s: string) => s.replace(/[“”‘’"']/g, "").replace(/\s+/g, " ").replace(/[\s.,;:…]+$/, "").trim();
    let checked = 0;
    const wrong: string[] = [];
    const visit = (node: unknown) => {
      if (typeof node !== "object" || node === null) return;
      const item = node as Record<string, unknown>;
      if (typeof item.text === "string" && typeof item.reference === "string") {
        const ref = parseReference(item.reference);
        if (ref?.chapter && ref.verse) {
          const text = getPassageText(web, ref.book, ref.chapter, ref.verse, ref.endVerse);
          // A quotation may start with a capital where the sentence does not.
          if (!plain(text!).toLowerCase().includes(plain(item.text).toLowerCase())) wrong.push(`${item.reference}: ${item.text} ≠ ${text}`);
          checked++;
        }
      }
      Object.values(item).forEach(visit);
    };
    visit(messages);
    expect(wrong).toEqual([]);
    expect(checked).toBeGreaterThanOrEqual(10);
  });
});

describe("versification", () => {
  it("maps the closing doxology of Romans both ways", () => {
    expect(toReference("web", "ROM", { chapter: 14, verse: 24 })).toEqual({ chapter: 16, verse: 25 });
    expect(fromReference("web", "ROM", { chapter: 16, verse: 27 })).toEqual({ chapter: 14, verse: 26 });
    expect(toReference("web", "ROM", { chapter: 14, verse: 23 })).toEqual({ chapter: 14, verse: 23 });
    expect(referenceChapters("web", "ROM", 14)).toEqual([14, 16]);
    expect(referenceChapters("web", "ROM", 1)).toEqual([1]);
  });

  it("stores verses in the reference numbering", () => {
    const at = { translation: "web", book: "ROM", chapter: 14, verse: 25 };
    expect(verseSchema.parse(at)).toEqual({ translation: "web", book: "ROM", chapter: 16, verse: 26 });
    expect(verseSchema.safeParse({ ...at, book: "JHN", chapter: 3, verse: 37 }).success).toBe(false);
    expect(verseSchema.safeParse({ ...at, translation: "kjv" }).success).toBe(false);
  });
});

describe("references", () => {
  it.each([
    ["John 3:16", "JHN", 3, 16, null],
    ["john 3.16", "JHN", 3, 16, null],
    ["1 Jn 4:8", "1JN", 4, 8, null],
    ["1John 4:8", "1JN", 4, 8, null],
    ["First Corinthians 13", "1CO", 13, null, null],
    ["II Tim 3:16-17", "2TI", 3, 16, 17],
    ["Psalm 23:1–6", "PSA", 23, 1, 6],
    ["Ps 23", "PSA", 23, null, null],
    ["Song of Songs 2:4", "SNG", 2, 4, null],
    ["Jude 5", "JUD", 1, 5, null],
    ["John 3:16 (WEB)", "JHN", 3, 16, null],
    ["Genesis", "GEN", null, null, null],
  ])("reads %s", (input, book, chapter, verse, endVerse) => {
    expect(parseReference(input)).toEqual({ book, chapter, verse, endVerse });
  });

  it.each(["John 22", "Psalm 23:9", "John 3:40", "Hezekiah 3:16", "love", "John 3:18-16", "", "x".repeat(200), "Ju 1:1"])(
    "rejects %j",
    (input) => expect(parseReference(input)).toBeNull(),
  );

  it("formats, links and encodes", () => {
    expect(formatReference("John", 3, 16)).toBe("John 3:16");
    expect(formatReference("Psalm", 23, 1, 6)).toBe("Psalm 23:1–6");
    expect(passagePath("web", "1JN", 4, 8)).toBe("/bible/1-john/4#v8");
    expect(passagePath("other", "1JN", 4, 8)).toBe("/bible/other/1-john/4#v8");
    expect(encodePassage("PSA", 23, 1, 6)).toBe("PSA.23.1-6");
    expect(decodePassage("PSA.23.1-6")).toEqual({ book: "PSA", chapter: 23, verse: 1, endVerse: 6 });
    for (const bad of ["PSA.23.9", "XXX.1.1", "JHN.3", null, ["JHN.3.16"]]) expect(decodePassage(bad)).toBeNull();
  });

  it("recognises only our own translations", () => {
    expect(translationInReference("John 3:16 (WEB)")?.id).toBe("web");
    expect(translationInReference("John 3:16 (NIV)")).toBeNull();
  });
});

describe("translation registry", () => {
  it("only offers cleared translations, with notice and license", () => {
    expect(activeTranslations.length).toBeGreaterThan(0);
    for (const t of activeTranslations) {
      expect(t.status).toBe("active");
      expect(t.license).not.toBe("");
      expect(t.attribution).toContain(t.abbreviation);
    }
    expect(getTranslation("kjv")).toBeNull();
    expect(getTranslation("__proto__")).toBeNull();
  });

  it("refuses to serve text of a translation that is not cleared", () => {
    expect(() => getBookText({ ...web, status: "pending_license" }, "JHN")).toThrow();
  });

  it("matches the database seed", () => {
    const sql = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261218000100_bible.sql"), "utf8");
    for (const t of translations) {
      for (const value of [t.name, t.license, t.attribution, t.sourceUrl]) expect(sql).toContain(`'${value}'`);
    }
  });
});

describe("search", () => {
  const search = (text: string, page = 1, testament: "old" | "new" | null = null) =>
    searchScripture(web, parseSearch(text).query!, { testament }, page);

  it("finds words in any order and puts the phrase first", () => {
    const result = search("so loved the world");
    expect(result.hits[0]).toMatchObject({ book: "JHN", chapter: 3, verse: 16 });
    expect(search("world the loved so").total).toBe(result.total);
  });

  it("matches exact phrases in quotation marks", () => {
    expect(search('"Jesus wept"')).toMatchObject({ total: 1, hits: [{ book: "JHN", chapter: 11, verse: 35 }] });
    expect(search('"wept Jesus"').total).toBe(0);
  });

  it("ignores case and apostrophe style", () => {
    expect(search("GOD'S KINGDOM").total).toBe(search("god’s kingdom").total);
    expect(search("god's kingdom").total).toBeGreaterThan(10);
  });

  it("pages through results without gaps and keeps the page in range", () => {
    const first = search("faith");
    expect(first.hits).toHaveLength(searchLimits.pageSize);
    expect(first.pages).toBe(Math.ceil(first.total / searchLimits.pageSize));
    const keys = new Set<string>();
    for (let p = 1; p <= first.pages; p++) for (const h of search("faith", p).hits) keys.add(`${h.book}${h.chapter}:${h.verse}`);
    expect(keys.size).toBe(first.total);
    expect(search("faith", 9999).page).toBe(first.pages);
  });

  it("limits results to a testament", () => {
    expect(search("faith", 1, "old").total + search("faith", 1, "new").total).toBe(search("faith").total);
  });

  it("validates input", () => {
    expect(parseSearch(undefined)).toEqual({ text: "", query: null });
    expect(parseSearch("a").query).toBeNull();
    expect(parseSearch("%%% ***").query).toBeNull();
    expect(parseSearch("x ".repeat(500)).text.length).toBeLessThanOrEqual(searchLimits.queryMax);
    expect(search("zzzzqq")).toMatchObject({ total: 0, hits: [], page: 1 });
    expect(pageParam("2")).toBe(2);
    for (const bad of ["0", "-1", "1.5", "x", undefined, "99999"]) expect(pageParam(bad)).toBe(1);
  });

  it("marks matches without changing the text", () => {
    const text = getPassageText(web, "JHN", 3, 16)!;
    const parts = segments(text, parseSearch("love world").query!);
    expect(parts.map((p) => p.text).join("")).toBe(text);
    expect(parts.filter((p) => p.hit).map((p) => p.text)).toEqual(["loved", "world"]);
  });
});

describe("daily verse", () => {
  it("lists distinct passages that all exist", () => {
    expect(new Set(dailyVerseRefs).size).toBe(dailyVerseRefs.length);
    for (const value of dailyVerseRefs) {
      const ref = decodePassage(value);
      expect(ref, value).not.toBeNull();
      const at = fromReference(web.versification, ref!.book, ref!);
      const end = ref!.endVerse ? at.verse + ref!.endVerse - ref!.verse : null;
      expect(getPassageText(web, ref!.book, at.chapter, at.verse, end), value).toBeTruthy();
    }
  });

  it("is the same for a date and changes the next day", () => {
    expect(getDailyVerse("2026-12-18")).toEqual(getDailyVerse("2026-12-18"));
    expect(getDailyVerse("2026-12-18")?.text).not.toBe(getDailyVerse("2026-12-19")?.text);
    expect(getDailyVerse("nonsense")).toBeNull();
    expect(getDailyVerse("2026-12-18", "not-a-translation")?.translation.id).toBe("web");
  });

  it("uses the configured time zone for the date", () => {
    const late = new Date("2026-12-18T23:30:00Z");
    expect(dateIn("UTC", late)).toBe("2026-12-18");
    expect(dateIn("Europe/Stockholm", late)).toBe("2026-12-19");
    process.env.DAILY_VERSE_TIMEZONE = "Not/AZone";
    expect(dailyVerseTimeZone()).toBe("UTC");
    delete process.env.DAILY_VERSE_TIMEZONE;
  });
});

describe("personal study input", () => {
  it("replaces invalid preferences with defaults", () => {
    expect(normalizePreferences(null)).toEqual(defaultPreferences);
    expect(normalizePreferences({ theme: "neon", fontSize: 99, width: "1", translation: "niv" })).toEqual(defaultPreferences);
    expect(normalizePreferences({ theme: "dark", fontSize: 5 })).toMatchObject({ theme: "dark", fontSize: 5 });
    expect(preferencesSchema.safeParse({ ...defaultPreferences, fontSize: 6 }).success).toBe(false);
  });

  it("validates notes", () => {
    expect(noteTextSchema.safeParse({ title: "", content: "   " }).success).toBe(false);
    expect(noteTextSchema.safeParse({ title: "", content: "x".repeat(10_001) }).success).toBe(false);
    expect(noteTextSchema.parse({ title: " A  b ", content: " hi\r\nyou " })).toEqual({ title: "A b", content: "hi\nyou" });
  });
});
