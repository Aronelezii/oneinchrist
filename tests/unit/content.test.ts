import { describe, expect, it } from "vitest";
import { articles } from "@/content/articles";
import { authors } from "@/content/authors";
import { articleCategories, devotionalCategories } from "@/content/categories";
import { devotionals } from "@/content/devotionals";
import { verseCount } from "@/lib/bible/books";
import { getQuotation } from "@/lib/bible/quote";
import { emptyDevice, normalizeDevice, withNote, withSaved } from "@/lib/content/device";
import { readingMinutes } from "@/lib/content/reading-time";
import {
  browseContent,
  getCategories,
  getDevotionalFor,
  getFeatured,
  getRelated,
  isMissingContent,
  searchAuthors,
} from "@/lib/content/repository";
import { blocksOf, parseScripture, proseOf, referencesIn, scriptureCode, splitCitations } from "@/lib/content/scripture";
import { photos } from "@/lib/images";
import messages from "@/messages/en.json";

const items = [...devotionals, ...articles];

describe("sample content", () => {
  it("covers what the platform needs to show", () => {
    expect(devotionals.length).toBeGreaterThanOrEqual(8);
    expect(articles.length).toBeGreaterThanOrEqual(8);
    expect(authors.length).toBeGreaterThanOrEqual(3);
  });

  it("is marked as a sample, with authors described as fictional", () => {
    for (const item of items) expect(item.status).toBe("demo");
    for (const author of authors) {
      expect(author.status).toBe("demo");
      expect(author.image).toBeNull();
      expect(author.bio).toContain("fictional");
      expect(author.bio).not.toMatch(/\b(Dr|Rev|PhD|pastor|professor|ordained|degree)\b/i);
    }
  });

  it("has unique addresses and valid authors, categories, dates and photos", () => {
    for (const list of [devotionals, articles, authors, devotionalCategories, articleCategories]) {
      const slugs = list.map((i) => i.slug);
      expect(new Set(slugs).size).toBe(slugs.length);
      for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    }
    for (const item of items) {
      const known = item.kind === "devotional" ? devotionalCategories : articleCategories;
      for (const slug of item.categories) expect(known.map((c) => c.slug)).toContain(slug);
      expect(authors.map((a) => a.slug)).toContain(item.author);
      expect(photos[item.cover.photo]).toBeDefined();
      expect(new Date(`${item.publishedAt}T00:00:00Z`).toISOString().slice(0, 10)).toBe(item.publishedAt);
      expect(readingMinutes(item)).toBeGreaterThanOrEqual(1);
    }
    for (const article of articles) {
      const ids = article.sections.map((s) => s.id);
      expect(new Set(ids).size).toBe(ids.length);
      // Anchors the page itself uses.
      for (const id of ids) expect(["notes", "references", "related", "related-devotionals"]).not.toContain(id);
    }
  });
});

describe("Scripture in content", () => {
  it("only cites passages that exist", () => {
    for (const item of items) {
      const all = [...referencesIn(item), ...(item.kind === "article" ? item.relatedPassages : [])];
      expect(all.length).toBeGreaterThan(0);
      for (const ref of all) {
        if (!ref.verse) continue;
        expect(ref.endVerse ?? ref.verse).toBeLessThanOrEqual(verseCount(ref.book, ref.chapter));
        expect(getQuotation(scriptureCode(ref))?.text, scriptureCode(ref)).toBeTruthy();
      }
    }
  });

  it("quotes passages from the Bible text, never from the content file", () => {
    for (const item of items) {
      for (const block of blocksOf(item)) {
        if (block.type === "scripture") expect(Object.keys(block)).toEqual(["type", "reference"]);
      }
      // Quotation marks in prose would hide words that nothing checks.
      for (const text of proseOf(item)) expect(text).not.toMatch(/[“”"]/);
    }
  });

  it("understands references and citations", () => {
    expect(parseScripture("PSA.23")).toEqual({ book: "PSA", chapter: 23, verse: null, endVerse: null });
    expect(parseScripture("ROM.8.26-27")).toMatchObject({ book: "ROM", chapter: 8, verse: 26, endVerse: 27 });
    for (const bad of ["PSA.151", "JHN.3.99", "XYZ.1", "John 3:16", ""]) expect(parseScripture(bad)).toBeNull();
    expect(splitCitations("See [[JHN.3.16]].")).toEqual([
      { text: "See " },
      { reference: { book: "JHN", chapter: 3, verse: 16, endVerse: null } },
      { text: "." },
    ]);
    expect(() => splitCitations("See [[JHN.3.99]].")).toThrow();
  });
});

describe("browsing", () => {
  it("pages through everything once, newest first", async () => {
    const seen = [];
    const first = await browseContent({ kind: "devotional", pageSize: 4 });
    for (let page = 1; page <= first.pages; page++) seen.push(...(await browseContent({ kind: "devotional", page, pageSize: 4 })).items);
    expect(seen).toHaveLength(devotionals.length);
    expect(new Set(seen).size).toBe(devotionals.length);
    const dates = seen.map((i) => i.publishedAt);
    expect(dates).toEqual([...dates].sort().reverse());
    expect((await browseContent({ kind: "devotional", page: 999 })).page).toBe(2);
  });

  it("filters by category", async () => {
    for (const kind of ["devotional", "article"] as const) {
      for (const category of await getCategories(kind)) {
        const { items: found, total } = await browseContent({ kind, category: category.slug, pageSize: 100 });
        expect(total).toBe(category.count);
        for (const item of found) expect(item.categories).toContain(category.slug);
      }
    }
  });

  it("searches titles, text, categories and authors", async () => {
    const slugs = async (q: string, kind?: "devotional" | "article") => (await browseContent({ q, kind, pageSize: 100 })).items.map((i) => i.slug);
    expect((await slugs("nicaea"))[0]).toBe("what-happened-at-the-council-of-nicaea");
    expect(await slugs("manna")).toEqual(expect.arrayContaining(["enough-for-today", "the-lords-prayer-line-by-line"]));
    expect(await slugs("manna", "article")).toEqual(["the-lords-prayer-line-by-line"]);
    expect((await slugs("miriam vale")).length).toBeGreaterThan(2);
    expect(await slugs("zebra")).toEqual([]);
    expect(await slugs("x")).toEqual([]);
    // Codes of cited passages are not words of the text.
    expect(await slugs("EXO")).toEqual([]);
    expect((await searchAuthors("elena")).map((a) => a.slug)).toEqual(["elena-marsh"]);
  });

  it("gives each day one devotional, the same for everyone", async () => {
    expect((await getDevotionalFor("2026-12-16"))?.slug).toBe("when-you-dont-know-what-to-pray");
    const days = Array.from({ length: devotionals.length }, (_, i) => new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10));
    const chosen = await Promise.all(days.map(getDevotionalFor));
    expect(new Set(chosen.map((d) => d?.slug)).size).toBe(devotionals.length);
    expect(await getDevotionalFor(days[0])).toBe(chosen[0]);
    expect(await getDevotionalFor("nonsense")).toBeNull();
  });

  it("relates pieces by category and never to themselves", async () => {
    const [trinity] = articles.filter((a) => a.slug === "what-christians-mean-by-the-trinity");
    const related = await getRelated(trinity, "article", 3);
    expect(related).toHaveLength(3);
    expect(related.map((i) => i.slug)).not.toContain(trinity.slug);
    expect(related[0].categories.some((c) => trinity.categories.includes(c))).toBe(true);
    expect((await getFeatured("article"))[0].featured).toBe(true);
  });

  it("knows which addresses do not exist", () => {
    for (const path of [
      "/devotionals",
      "/devotionals/enough-for-today",
      "/devotionals/enough-for-today/",
      "/devotionals/category/hope",
      "/articles/what-is-a-disciple",
      "/articles/category/church-history",
      "/authors/daniel-hart",
      "/bible/john",
      "/",
    ]) {
      expect(isMissingContent(path), path).toBe(false);
    }
    for (const path of [
      "/devotionals/nope",
      "/devotionals/what-is-a-disciple",
      "/devotionals/category",
      "/devotionals/category/church-history",
      "/devotionals/enough-for-today/more",
      "/articles/category/hope/more",
      "/authors/nobody",
    ]) {
      expect(isMissingContent(path), path).toBe(true);
    }
  });
});

describe("kept on the device", () => {
  const item = { kind: "article", slug: "leading-by-serving", title: "Leading by Serving" } as const;

  it("saves, removes and takes notes", () => {
    const saved = withSaved(withSaved(emptyDevice, item, true), item, true);
    expect(saved.saved).toEqual([item]);
    expect(withSaved(saved, item, false).saved).toEqual([]);
    const noted = withNote(saved, "article/leading-by-serving", "  Read again  ");
    expect(noted.notes).toEqual({ "article/leading-by-serving": "Read again" });
    expect(withNote(noted, "article/leading-by-serving", " ").notes).toEqual({});
  });

  it("ignores damaged data", () => {
    expect(normalizeDevice(null)).toEqual(emptyDevice);
    expect(
      normalizeDevice({
        textSize: 9,
        saved: [item, item, { kind: "page", slug: "x", title: "x" }, { ...item, slug: "../admin" }, null],
        notes: { "article/a": "ok", "bad key": "no", "article/b": 5 },
      }),
    ).toEqual({ textSize: 1, saved: [item], notes: { "article/a": "ok" } });
  });
});

describe("wording", () => {
  it("says that samples are unreviewed and where personal data is kept", () => {
    expect(messages.Content.sample.pieceText).toMatch(/not been reviewed/);
    expect(messages.Reading.notes.about).toMatch(/not in your account/);
    expect(messages.Reading.saved.onDevice).toMatch(/this device only/);
  });
});
