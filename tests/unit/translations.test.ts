import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { activeLocales } from "@/i18n/config";
import { books } from "@/lib/bible/books";
import type { BookTranslator } from "@/lib/bible/labels";
import { splitReferenceList } from "@/lib/bible/reference-list";
import { quotedTranslation } from "@/lib/scripture-quotes";

type Tree = { [key: string]: string | string[] | Tree };
const read = (locale: string) =>
  JSON.parse(readFileSync(join(__dirname, "../../src/messages", `${locale}.json`), "utf8")) as Tree;

/** Every `references` list in the messages, by path. (One is a heading, without numbers.) */
function referenceLists(tree: Tree, path = ""): [string, string][] {
  return Object.entries(tree).flatMap(([key, value]) => {
    if (key === "references" && typeof value === "string" && /\d/.test(value)) return [[path, value] as [string, string]];
    return value && typeof value === "object" && !Array.isArray(value) ? referenceLists(value, `${path}.${key}`) : [];
  });
}

const translator = (messages: Tree): BookTranslator => {
  const { psalm, names } = messages.BibleBooks as { psalm: string; names: Record<string, string> };
  return (key) => (key === "psalm" ? psalm : names[key.slice("names.".length)]);
};

const linksOf = (locale: string) => {
  const messages = read(locale);
  return referenceLists(messages).map(([path, list]) => [
    path,
    splitReferenceList(translator(messages), list).map(({ href }) => href),
  ]);
};

describe("Bible references in the interface text", () => {
  const english = linksOf("en");

  it("finds the lists", () => {
    expect(english.length).toBeGreaterThan(20);
  });

  it.each(activeLocales)("%s: every reference opens the same passage as in English", (locale) => {
    const links = linksOf(locale);
    expect(links.flatMap(([, hrefs]) => hrefs)).not.toContain(null);
    expect(links).toEqual(english);
  });

  it("keeps text that is not a known passage without a link", () => {
    const t = translator(read("en"));
    expect(splitReferenceList(t, "John 3:16 · Tobit 1:1 · See also")).toEqual([
      { text: "John 3:16", href: "/bible/john/3#v16" },
      { text: "Tobit 1:1", href: null },
      { text: "See also", href: null },
    ]);
  });

  it.each(activeLocales)("%s: names all books differently", (locale) => {
    const { names } = read(locale).BibleBooks as { names: Record<string, string> };
    expect(new Set(Object.values(names)).size).toBe(books.length);
  });
});

describe("short quotations", () => {
  const texts = (locale: string) =>
    Object.fromEntries(Object.entries(read(locale).Scripture as Record<string, { text: string }>).map(([k, v]) => [k, v.text]));

  it("quotes the same words wherever the same translation is named", () => {
    for (const locale of activeLocales) {
      if (quotedTranslation[locale].name === quotedTranslation.en.name) expect(texts(locale)).toEqual(texts("en"));
      else expect(texts(locale)).not.toEqual(texts("en"));
    }
  });
});
