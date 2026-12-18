import { useTranslations } from "next-intl";
import { groupsIn, type Testament } from "@/lib/bible/books";
import { bookLabel } from "@/lib/bible/labels";
import { BibleLink } from "./bible-link";

/** Every book of a testament, in order and grouped, with chapter counts. */
export function BookList({ testament, headingLevel = 2 }: { testament: Testament; headingLevel?: 2 | 3 }) {
  const t = useTranslations("Bible.books");
  const tBooks = useTranslations("BibleBooks");
  const Heading = `h${headingLevel}` as const;
  return (
    <div className="space-y-8">
      {groupsIn(testament).map((group) => (
        <section key={group.key} aria-labelledby={`group-${group.key}`}>
          <Heading id={`group-${group.key}`} className="font-heading text-lg font-bold text-navy">
            {t(`groups.${group.key}`)}
          </Heading>
          <ul className="mt-3 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
            {group.books.map((book) => (
              <li key={book.id}>
                <BibleLink
                  book={book.id}
                  className="flex min-h-13 items-center justify-between gap-3 rounded-xl border border-line bg-white px-4 py-3 transition-colors hover:border-navy/30"
                >
                  <span className="font-heading font-semibold text-navy">{bookLabel(tBooks, book.id)}</span>
                  <span className="shrink-0 text-sm text-slate">{t("chapters", { count: book.chapters })}</span>
                </BibleLink>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
