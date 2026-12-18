import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

const linkClass =
  "inline-flex h-11 items-center gap-1.5 rounded-full border border-line bg-white px-4 font-heading text-sm font-semibold text-navy transition-colors hover:border-navy/30";

/** Build an address from a path and the filters that are set. */
export function withQuery(path: string, query: Record<string, string | number | null | undefined>) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) if (value) params.set(key, String(value));
  const text = params.toString();
  return text ? `${path}?${text}` : path;
}

export function Pagination({
  page,
  pages,
  hasMore,
  path,
  query = {},
  hash,
}: {
  page: number;
  /** Total number of pages, when known. */
  pages?: number;
  hasMore?: boolean;
  path: string;
  query?: Record<string, string | null | undefined>;
  /** Part of the page the list is in. */
  hash?: string;
}) {
  const t = useTranslations("Bible.pagination");
  const more = pages ? page < pages : Boolean(hasMore);
  if (page <= 1 && !more) return null;
  const href = (n: number) => withQuery(path, { ...query, page: n > 1 ? n : null }) + (hash ? `#${hash}` : "");
  return (
    <nav aria-label={t("label")} className="mt-8 flex items-center justify-between gap-3">
      {page > 1 ? (
        <Link href={href(page - 1)} rel="prev" className={linkClass}>
          <ChevronLeft aria-hidden="true" className="size-4" />
          {t("previous")}
        </Link>
      ) : (
        <span />
      )}
      <span className="text-sm text-slate">{pages ? t("status", { page, pages }) : t("page", { page })}</span>
      {more ? (
        <Link href={href(page + 1)} rel="next" className={linkClass}>
          {t("next")}
          <ChevronRight aria-hidden="true" className="size-4" />
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
