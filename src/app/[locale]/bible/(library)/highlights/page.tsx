import { Highlighter, CircleAlert } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { PanelSkeleton } from "@/components/account/account-ui";
import { Pagination } from "@/components/bible/pagination";
import { SavedFilter } from "@/components/bible/saved-filter";
import { HighlightList } from "@/components/bible/saved-lists";
import { ButtonLink } from "@/components/shared/button-link";
import { EmptyState } from "@/components/social/empty-state";
import { SocialPageHeader } from "@/components/social/page-header";
import { getPathname } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { requireUser } from "@/lib/auth/session";
import { highlightColors, type HighlightColor } from "@/lib/bible/constants";
import { bibleRoutes } from "@/lib/bible/paths";
import { bookParam, getHighlights, getSavedCounts } from "@/lib/bible/queries";
import { pageParam } from "@/lib/bible/validation";
import { buildPrivatePageMetadata } from "@/lib/metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]/bible/highlights">): Promise<Metadata> {
  const { locale } = await params;
  return buildPrivatePageMetadata({ locale: locale as AppLocale, page: "bibleHighlights" });
}

type Search = PageProps<"/[locale]/bible/highlights">["searchParams"];

/** Only ever the signed-in member's own data (enforced by RLS). */
async function Highlights({ searchParams }: { searchParams: Search }) {
  const user = await requireUser(bibleRoutes.highlights);
  const [params, locale, t] = await Promise.all([searchParams, getLocale(), getTranslations("Bible")]);
  const book = bookParam(params.book);
  const color = highlightColors.includes(params.color as HighlightColor) ? (params.color as HighlightColor) : null;
  const [result, saved] = await Promise.all([
    getHighlights(user.id, { book, color }, pageParam(params.page)),
    getSavedCounts(),
  ]);
  if (!result) {
    return (
      <EmptyState icon={CircleAlert} tone="error" title={t("lists.failedTitle")}>
        {t("lists.failedText")}
      </EmptyState>
    );
  }
  const counts = (saved ?? []).filter((r) => r.highlights > 0).map((r) => ({ book: r.book, count: r.highlights }));
  return (
    <>
      {counts.length > 0 && (
        <SavedFilter
          action={getPathname({ href: bibleRoutes.highlights, locale })}
          counts={counts}
          book={book}
          color={color}
        />
      )}
      {result.items.length > 0 ? (
        <HighlightList items={result.items} />
      ) : counts.length > 0 ? (
        <EmptyState icon={Highlighter} title={t("lists.emptyFilterTitle")}>
          {t("lists.emptyFilterText")}
        </EmptyState>
      ) : (
        <EmptyState
          icon={Highlighter}
          title={t("highlights.emptyTitle")}
          action={
            <ButtonLink href={bibleRoutes.home} size="default">
              {t("lists.browse")}
            </ButtonLink>
          }
        >
          {t("highlights.emptyText")}
        </EmptyState>
      )}
      <Pagination page={result.page} pages={result.pages} path={bibleRoutes.highlights} query={{ book, color }} />
    </>
  );
}

export default async function HighlightsPage({ searchParams }: PageProps<"/[locale]/bible/highlights">) {
  const t = await getTranslations("Bible.highlights");
  return (
    <>
      <SocialPageHeader title={t("title")} description={t("description")} />
      <Suspense fallback={<PanelSkeleton rows={4} />}>
        <Highlights searchParams={searchParams} />
      </Suspense>
    </>
  );
}
