/**
 * Converts a legally cleared Bible translation from USFM (as published by
 * eBible.org) into the JSON files the app reads, one file per book.
 *
 *   node scripts/import-bible.mjs <folder with .usfm files> <translation id>
 *
 * Only words of Scripture are kept: verse text, psalm titles, speaker labels
 * and the "Book 1–5" headings of the Psalms. Footnotes, cross-references,
 * Strong's numbers and introductions are left out. The text is never altered;
 * only markup and repeated spaces are removed.
 *
 * Check the license before importing anything, and add the translation to
 * src/lib/bible/translations.ts and the database (see README).
 */
import fs from "node:fs";
import path from "node:path";

const [source, translation] = process.argv.slice(2);
if (!source || !/^[a-z0-9]+$/.test(translation ?? "")) {
  console.error("Usage: node scripts/import-bible.mjs <usfm folder> <translation id>");
  process.exit(1);
}

const bookIds = (
  "GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL " +
  "MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV"
).split(" ");

const SKIP = new Set(["id", "ide", "h", "toc1", "toc2", "toc3", "mt1", "mt2", "mt3", "cl", "ip", "is1", "ili", "rem"]);
/** Paragraph markers → the styles the reader knows. */
const BLOCKS = { p: "p", nb: "m", m: "m", mi: "i", pi1: "i", li1: "l", q1: "q", q2: "r" };
const HEADINGS = { d: "d", sp: "sp", ms1: "ms" };

function clean(text) {
  const out = text
    .replace(/\\f .*?\\f\*/gs, "")
    .replace(/\\x .*?\\x\*/gs, "")
    .replace(/\\\+?w ([^|\\]*?)(?:\|[^\\]*)?\\\+?w\*/g, "$1")
    .replace(/\\\+?(?:wj|qs|bk|wh)\*/g, "")
    .replace(/\\\+?(?:wj|qs|bk|wh) ?/g, "");
  if (out.includes("\\") || out.includes("|")) throw new Error(`Unhandled markup: ${out.slice(0, 200)}`);
  return out.replace(/\s+/g, " ");
}

function parseBook(usfm) {
  const chapters = [];
  let chapter = null;
  let block = null;
  let verse = 0;
  // Headings that come before \c belong to the next chapter.
  let gap = false;

  const open = (s) => {
    block = { s, v: [] };
    if (gap) block.g = 1;
    gap = false;
    chapter.blocks.push(block);
  };
  const add = (raw) => {
    const text = clean(raw);
    if (!text.trim()) return;
    if (!block) open("m");
    const last = block.v.at(-1);
    if (last && last[0] === verse) last[1] += text;
    else block.v.push([verse, text]);
  };

  // Split on markers that start a line; inline markers stay inside the text.
  for (const part of usfm.replace(/\r/g, "").replace(/\\v /g, "\n\\v ").split(/\n(?=\\)/)) {
    const match = part.match(/^\uFEFF?\\([a-z]+\d?)(?:\s+|$)([\s\S]*)$/);
    if (!match) throw new Error(`Unexpected line: ${part.slice(0, 120)}`);
    const [, marker, rest] = match;
    if (SKIP.has(marker)) continue;
    if (marker === "c") {
      chapter = { n: Number(rest.trim()), blocks: [] };
      if (chapter.n !== chapters.length + 1) throw new Error(`Chapter out of order: ${rest}`);
      chapters.push(chapter);
      block = null;
      verse = 0;
      gap = false;
    } else if (marker === "v") {
      const v = rest.match(/^(\d+)\s*([\s\S]*)$/);
      if (!v) throw new Error(`Verse number: ${rest.slice(0, 60)}`);
      if (Number(v[1]) <= verse) throw new Error(`Verse out of order: ${chapter.n}:${v[1]}`);
      verse = Number(v[1]);
      add(v[2] + " ");
    } else if (marker === "b") {
      gap = true;
    } else if (marker in HEADINGS) {
      if (marker === "ms1" && !chapter) continue; // handled by the reader as Psalm 1
      chapter.blocks.push({ s: HEADINGS[marker], t: clean(rest).trim() });
      block = null;
    } else if (marker in BLOCKS) {
      open(BLOCKS[marker]);
      add(rest + " ");
    } else {
      throw new Error(`Unknown marker \\${marker}`);
    }
  }

  for (const c of chapters) {
    c.blocks = c.blocks.filter((b) => b.t || b.v?.length);
    for (const b of c.blocks) for (const v of b.v ?? []) v[1] = v[1].replace(/\s+/g, " ").trim();
  }
  return chapters;
}

const out = path.resolve("data/bible", translation);
fs.mkdirSync(out, { recursive: true });
const files = fs.readdirSync(source).filter((f) => f.endsWith(".usfm"));
const index = {};
for (const id of bookIds) {
  const file = files.find((f) => f.replace(/^\d+-/, "").startsWith(id));
  if (!file) throw new Error(`Missing book ${id}`);
  const usfm = fs.readFileSync(path.join(source, file), "utf8");
  if (!usfm.replace(/^\uFEFF/, "").startsWith(`\\id ${id}`)) throw new Error(`${file} is not ${id}`);
  const chapters = parseBook(usfm);
  // Last verse number of every chapter, and verse numbers this edition omits.
  index[id] = chapters.map((c) => {
    const numbers = new Set(c.blocks.flatMap((b) => (b.v ?? []).map((v) => v[0])).filter((n) => n > 0));
    return Math.max(...numbers);
  });
  fs.writeFileSync(path.join(out, `${id}.json`), JSON.stringify({ id, chapters }) + "\n");
}
fs.writeFileSync(path.join(out, "index.json"), JSON.stringify(index) + "\n");
const chapterCount = Object.values(index).reduce((n, c) => n + c.length, 0);
console.log(`Imported ${translation}: ${Object.keys(index).length} books, ${chapterCount} chapters`);
