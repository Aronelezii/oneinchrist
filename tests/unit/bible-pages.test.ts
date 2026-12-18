import { describe, expect, it } from "vitest";
import { checkBiblePath, parsePassageAddress } from "@/lib/bible/address";
import { books, getBook, type BookId } from "@/lib/bible/books";
import { collections, featuredPassages, popularBooks, popularPassages } from "@/lib/bible/curated";
import { emptyLibrary, normalizeLibrary, recentLimit, withFavorite, withRecent } from "@/lib/bible/device";
import { bibleRoutes } from "@/lib/bible/paths";
import { getQuotation } from "@/lib/bible/quote";
import { passagePath } from "@/lib/bible/reference";
import { suggestPassages } from "@/lib/bible/suggest";
import { activeTranslations, plannedTranslationLanguages, translations } from "@/lib/bible/translations";
import messages from "@/messages/en.json";

const read = (path: string) => parsePassageAddress(path.replace(/^\/bible\//, "").split("/"));

describe("passage addresses", () => {
  it("has a short address for every book and chapter", () => {
    let chapters = 0;
    for (const book of books) {
      expect(passagePath("web", book.id)).toBe(`/bible/${book.slug}`);
      expect(read(`/bible/${book.slug}`)).toMatchObject({ translation: "web", explicit: false, chapter: null });
      for (let chapter = 1; chapter <= book.chapters; chapter++) {
        const address = read(passagePath("web", book.id, chapter));
        expect(address?.book?.id).toBe(book.id);
        expect(address?.chapter).toBe(chapter);
        chapters++;
      }
      expect(read(`/bible/${book.slug}/${book.chapters + 1}`)).toBeNull();
    }
    expect(chapters).toBe(1189);
  });

  it("still understands addresses that name a translation", () => {
    expect(read("/bible/web/john/3")).toMatchObject({ translation: "web", explicit: true, chapter: 3 });
    expect(read("/bible/web")).toMatchObject({ translation: "web", book: null });
    expect(read("/bible/kjv/john/3")).toMatchObject({ translation: "kjv", explicit: true, chapter: 3 });
  });

  it("rejects everything else", () => {
    for (const path of ["nope", "john/0", "john/x", "john/03", "john/3/16", "web/nope", "web/john/22", "web/john/3/16", "a.b/john", ""]) {
      expect(read(path), path).toBeNull();
    }
  });

  it("tells the proxy what is missing or has moved", () => {
    for (const path of ["/", "/community", "/bible", "/bible/john/3", "/bible/kjv/john/3", ...Object.values(bibleRoutes)]) {
      expect(checkBiblePath(path), path).toBeNull();
    }
    for (const path of ["/bible/nope", "/bible/john/99", "/bible/john/3/16", "/bible/search/x"]) {
      expect(checkBiblePath(path), path).toEqual({ missing: true });
    }
    expect(checkBiblePath("/bible/web/john/3")).toEqual({ redirect: "/bible/john/3" });
    expect(checkBiblePath("/bible/web/john")).toEqual({ redirect: "/bible/john" });
    expect(checkBiblePath("/bible/web")).toEqual({ redirect: "/bible/books" });
  });

  it("keeps book names, translations and pages apart", () => {
    const pages = Object.values(bibleRoutes).map((route) => route.split("/")[2]);
    for (const { id } of translations) expect([...books.map((b) => b.slug), ...pages]).not.toContain(id);
    for (const { slug } of books) expect(pages).not.toContain(slug);
  });
});

describe("curated passages", () => {
  it("quotes the bundled text for every reference", () => {
    for (const passage of [...featuredPassages, ...collections.flatMap((c) => c.passages)]) {
      const quotation = getQuotation(passage);
      expect(quotation?.text.length, passage).toBeGreaterThan(20);
      expect(quotation?.translation.id).toBe("web");
    }
    expect(getQuotation("JHN.3.99")).toBeNull();
  });

  it("links only to chapters that exist, with a name for each", () => {
    expect(new Set(popularBooks).size).toBe(popularBooks.length);
    for (const { key, book, chapter } of popularPassages) {
      expect(chapter).toBeLessThanOrEqual(getBook(book).chapters);
      expect(messages.Bible.popular.items[key]).toBeTruthy();
    }
    for (const { key } of collections) expect(messages.Bible.collections.items[key]).toBeTruthy();
  });

  it("does not list a language as planned once it has a translation", () => {
    for (const code of plannedTranslationLanguages) {
      expect(activeTranslations.some((t) => t.languageCode === code)).toBe(false);
    }
  });
});

describe("search suggestions", () => {
  const names = messages.BibleBooks.names as Record<BookId, string>;
  const suggest = (text: string) => suggestPassages(text, (book) => names[book]).map((r) => [r.book, r.chapter, r.verse]);

  it("suggests a passage for a reference", () => {
    expect(suggest("john 3:16")).toEqual([["JHN", 3, 16]]);
    expect(suggest("Psalm 23")).toEqual([["PSA", 23, null]]);
    expect(suggest("john 99")).toEqual([]);
  });

  it("suggests books by the start of any word in their name", () => {
    expect(suggest("gen")).toEqual([["GEN", null, null]]);
    expect(suggest("john").map(([book]) => book)).toEqual(["JHN", "1JN", "2JN", "3JN"]);
    expect(suggest("solomon").map(([book]) => book)).toEqual(["SNG"]);
    expect(suggest("j").length).toBe(6);
    for (const text of ["", "  ", "forgiveness", "x".repeat(200)]) expect(suggest(text)).toEqual([]);
  });
});

describe("what the browser remembers", () => {
  const item = (book: BookId, chapter: number) => ({ translation: "web", book, chapter, openedAt: "2026-12-18T10:00:00.000Z" });

  it("keeps the latest chapters, each once", () => {
    let library = emptyLibrary;
    for (let chapter = 1; chapter <= 10; chapter++) library = withRecent(library, item("JHN", chapter));
    library = withRecent(library, item("JHN", 8));
    expect(library.recent.map((r) => r.chapter)).toEqual([8, 10, 9, 7, 6, 5]);
    expect(library.recent).toHaveLength(recentLimit);
  });

  it("adds and removes favourites", () => {
    const on = withFavorite(withFavorite(emptyLibrary, "PSA", true), "PSA", true);
    expect(on.favorites).toEqual(["PSA"]);
    expect(withFavorite(on, "PSA", false).favorites).toEqual([]);
  });

  it("drops anything invalid", () => {
    for (const bad of [null, 3, "x", [], { recent: {}, favorites: "PSA" }]) expect(normalizeLibrary(bad)).toEqual(emptyLibrary);
    const stored = {
      recent: [null, item("JHN", 3), item("JHN", 3), item("JHN", 99), { ...item("GEN", 1), translation: "niv" }, { ...item("GEN", 2), openedAt: "?" }],
      favorites: ["PSA", "PSA", "XXX", 4],
    };
    expect(normalizeLibrary(stored)).toEqual({ recent: [item("JHN", 3), item("GEN", 1)], favorites: ["PSA"] });
  });
});
