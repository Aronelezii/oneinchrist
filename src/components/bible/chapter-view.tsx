import { Reader } from "@/components/bible/reader";
import { adjacentChapter, type BibleBook, type ChapterRef } from "@/lib/bible/books";
import { chapterVerses, getChapter, getVerseCounts } from "@/lib/bible/provider";
import { getChapterUserData } from "@/lib/bible/queries";
import { activeTranslations, type Translation } from "@/lib/bible/translations";
import type { TranslationInfo } from "@/lib/bible/types";

const info = (t: Translation): TranslationInfo => ({
  id: t.id,
  name: t.name,
  abbreviation: t.abbreviation,
  languageCode: t.languageCode,
  attribution: t.attribution,
  canCopy: t.permissions.copy,
  canShare: t.permissions.share,
});
const place = (ref: ChapterRef | null) => ref && { book: ref.book.id, chapter: ref.chapter };

/** One chapter in the reader. */
export function ChapterView({ translation, book, chapter }: { translation: Translation; book: BibleBook; chapter: number }) {
  const content = getChapter(translation, book.id, chapter);
  const present = chapterVerses(content);
  const last = getVerseCounts(translation, book.id)[chapter - 1];
  const omitted = Array.from({ length: last }, (_, i) => i + 1).filter((verse) => !present.has(verse));
  return (
    <Reader
      key={`${translation.id}.${book.id}.${chapter}`}
      translation={info(translation)}
      translations={activeTranslations.map(info)}
      book={book.id}
      chapter={chapter}
      blocks={content.blocks}
      omitted={omitted}
      previous={place(adjacentChapter(book, chapter, -1))}
      next={place(adjacentChapter(book, chapter, 1))}
      // Not awaited: private data streams in after the public text.
      userData={getChapterUserData(translation, book.id, chapter)}
    />
  );
}
