"use client";

import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useRouter } from "@/i18n/navigation";
import { booksIn, getBook, verseCount, type BookId } from "@/lib/bible/books";
import { bookLabel } from "@/lib/bible/labels";
import { passagePath } from "@/lib/bible/reference";

export const selectClass =
  "h-12 w-full rounded-xl border border-input bg-white px-4 text-[0.95rem] text-ink outline-none focus-visible:border-blue focus-visible:ring-3 focus-visible:ring-blue/20";

const numbers = (count: number) => Array.from({ length: count }, (_, i) => i + 1);

/** Dialog to jump to any book, chapter and verse. */
export function PassagePicker({
  open,
  onOpenChange,
  translation,
  book: initialBook,
  chapter: initialChapter,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  translation: string;
  book: BookId;
  chapter: number;
}) {
  const t = useTranslations("BibleReader.picker");
  const tBooks = useTranslations("BibleBooks");
  const tCommon = useTranslations("BibleReader.menu");
  const router = useRouter();
  const id = useId();
  const [book, setBook] = useState<BookId>(initialBook);
  const [chapter, setChapter] = useState(initialChapter);
  const [verse, setVerse] = useState(0);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    onOpenChange(false);
    router.push(passagePath(translation, book, chapter, verse || null));
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent closeLabel={tCommon("close")}>
        <DialogTitle>{t("title")}</DialogTitle>
        <DialogDescription>{t("description")}</DialogDescription>
        <form onSubmit={submit} className="mt-6 space-y-5">
          <div>
            <label htmlFor={`${id}-book`} className="font-heading text-sm font-bold text-navy">
              {t("book")}
            </label>
            <select
              id={`${id}-book`}
              value={book}
              onChange={(e) => {
                setBook(e.target.value as BookId);
                setChapter(1);
                setVerse(0);
              }}
              className={`${selectClass} mt-2`}
            >
              {(["old", "new"] as const).map((testament) => (
                <optgroup key={testament} label={t(testament === "old" ? "oldTestament" : "newTestament")}>
                  {booksIn(testament).map((b) => (
                    <option key={b.id} value={b.id}>
                      {bookLabel(tBooks, b.id)}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor={`${id}-chapter`} className="font-heading text-sm font-bold text-navy">
                {t("chapter")}
              </label>
              <select
                id={`${id}-chapter`}
                value={chapter}
                onChange={(e) => {
                  setChapter(Number(e.target.value));
                  setVerse(0);
                }}
                className={`${selectClass} mt-2`}
              >
                {numbers(getBook(book).chapters).map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor={`${id}-verse`} className="font-heading text-sm font-bold text-navy">
                {t("verse")}
              </label>
              <select
                id={`${id}-verse`}
                value={verse}
                onChange={(e) => setVerse(Number(e.target.value))}
                className={`${selectClass} mt-2`}
              >
                <option value={0}>{t("anyVerse")}</option>
                {numbers(verseCount(book, chapter)).map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <Button type="submit" className="w-full">
            {t("go")}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
