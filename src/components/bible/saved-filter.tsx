import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type { BookId } from "@/lib/bible/books";
import { highlightColors, bibleLimits, type HighlightColor } from "@/lib/bible/constants";
import { bookLabel } from "@/lib/bible/labels";

const fieldClass =
  "mt-1.5 h-11 w-full rounded-xl border border-input bg-white px-3.5 text-[0.95rem] text-ink outline-none focus-visible:border-blue focus-visible:ring-3 focus-visible:ring-blue/20";

/**
 * Filters for saved items: by book (only books that have any), and by
 * colour or words where they apply. A GET form, so it works without
 * JavaScript and the address can be kept.
 */
export function SavedFilter({
  action,
  counts,
  book,
  color,
  search,
}: {
  action: string;
  /** Books with saved items and how many, in Bible order. */
  counts: { book: BookId; count: number }[];
  book: BookId | null;
  /** Pass to show the colour filter. */
  color?: HighlightColor | null;
  /** Pass to show the search box. */
  search?: string;
}) {
  const t = useTranslations("Bible");
  const tColors = useTranslations("BibleReader.colors");
  const tBooks = useTranslations("BibleBooks");
  return (
    <form action={action} method="get" className="mb-6 flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 sm:flex-row sm:items-end">
      {search !== undefined && (
        <div className="min-w-0 flex-[2]">
          <label htmlFor="saved-search" className="text-sm font-semibold text-navy">
            {t("notes.searchLabel")}
          </label>
          <input
            id="saved-search"
            type="search"
            name="q"
            defaultValue={search}
            maxLength={bibleLimits.noteSearch}
            className={fieldClass}
          />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <label htmlFor="saved-book" className="text-sm font-semibold text-navy">
          {t("lists.filterBook")}
        </label>
        <select id="saved-book" name="book" defaultValue={book ?? ""} className={fieldClass}>
          <option value="">{t("lists.allBooks")}</option>
          {counts.map((row) => (
            <option key={row.book} value={row.book}>
              {bookLabel(tBooks, row.book)} ({row.count})
            </option>
          ))}
        </select>
      </div>
      {color !== undefined && (
        <div className="min-w-0 flex-1">
          <label htmlFor="saved-color" className="text-sm font-semibold text-navy">
            {t("lists.filterColor")}
          </label>
          <select id="saved-color" name="color" defaultValue={color ?? ""} className={fieldClass}>
            <option value="">{t("lists.allColors")}</option>
            {highlightColors.map((c) => (
              <option key={c} value={c} className="capitalize">
                {tColors(c)}
              </option>
            ))}
          </select>
        </div>
      )}
      <Button type="submit" variant="outline">
        {t("lists.apply")}
      </Button>
    </form>
  );
}
