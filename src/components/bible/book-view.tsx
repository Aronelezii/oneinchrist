import { getTranslations } from "next-intl/server";
import { Container } from "@/components/shared/container";
import { Link } from "@/i18n/navigation";
import { books, type BibleBook } from "@/lib/bible/books";
import { bookLabel } from "@/lib/bible/labels";
import { bibleRoutes } from "@/lib/bible/paths";
import { passagePath } from "@/lib/bible/reference";
import type { Translation } from "@/lib/bible/translations";
import { FavoriteBookButton } from "./device-library";

/** A book's chapters, with the books before and after it. */
export async function BookView({ translation, book }: { translation: Translation; book: BibleBook }) {
  const [t, tBooks, tNav] = await Promise.all([
    getTranslations("Bible.books"),
    getTranslations("BibleBooks"),
    getTranslations("BibleReader.nav"),
  ]);
  const name = bookLabel(tBooks, book.id);
  const testament = book.testament === "old" ? "oldTestament" : "newTestament";
  const neighbour = (other: BibleBook | undefined, label: string) =>
    other ? (
      <Link href={passagePath(translation.id, other.id)} className="rounded-xl px-3 py-2 hover:bg-white">
        <span className="block text-sm text-slate">{label}</span>
        <span className="font-heading font-bold text-navy">{bookLabel(tBooks, other.id)}</span>
      </Link>
    ) : (
      <span />
    );
  return (
    <div className="min-h-[70vh] bg-canvas">
      <Container className="max-w-4xl py-8 sm:py-12">
        <p className="flex flex-wrap gap-x-2 font-heading text-sm font-semibold text-slate">
          <Link href={bibleRoutes.home} className="hover:text-navy hover:underline">
            {tNav("home")}
          </Link>
          <span aria-hidden="true">/</span>
          <Link href={bibleRoutes[testament]} className="hover:text-navy hover:underline">
            {tNav(testament)}
          </Link>
        </p>
        <div className="mt-3 flex items-start justify-between gap-4">
          <h1 className="text-3xl font-extrabold text-navy sm:text-4xl">{name}</h1>
          <FavoriteBookButton book={book.id} />
        </div>
        <p className="mt-2 text-slate">
          {translation.name} · {t("chapters", { count: book.chapters })}
        </p>
        <h2 className="mt-8 font-heading text-lg font-bold text-navy">{t("chooseChapter")}</h2>
        <ul className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(3.25rem,1fr))] gap-2">
          {Array.from({ length: book.chapters }, (_, i) => i + 1).map((chapter) => (
            <li key={chapter}>
              <Link
                href={passagePath(translation.id, book.id, chapter)}
                prefetch={false}
                aria-label={t("chapterLabel", { book: name, chapter })}
                className="flex h-12 items-center justify-center rounded-xl border border-line bg-white font-heading font-semibold text-navy tabular-nums transition-colors hover:border-navy hover:bg-navy hover:text-white"
              >
                {chapter}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-10 flex justify-between gap-4 border-t border-line pt-5">
          {neighbour(books[book.order - 2], t("previousBook"))}
          {neighbour(books[book.order], t("nextBook"))}
        </div>
        <p className="mt-8 text-sm text-slate">{translation.attribution}</p>
      </Container>
    </div>
  );
}
