import { Bookmark, CircleAlert } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { PanelSkeleton } from "@/components/account/account-ui";
import { Pagination } from "@/components/bible/pagination";
import { SavedFilter } from "@/components/bible/saved-filter";
import { BookmarkList } from "@/components/bible/saved-lists";
import { ButtonLink } from "@/components/shared/button-link";
import { EmptyState } from "@/components/social/empty-state";
import { SocialPageHeader } from "@/components/social/page-header";
import { getPathname } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { requireUser } from "@/lib/auth/session";
import { bibleRoutes } from "@/lib/bible/paths";
import { bookParam, getBookmarks, getSavedCounts } from "@/lib/bible/queries";
import { pageParam } from "@/lib/bible/validation";
import { buildPrivatePageMetadata } from "@/lib/metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]/bible/bookmarks">): Promise<Metadata> {
  const { locale } = await params;
  return buildPrivatePageMetadata({ locale: locale as AppLocale, page: "bibleBookmarks" });
}

type Search = PageProps<"/[locale]/bible/bookmarks">["searchParams"];

/** Only ever the signed-in member's own data (enforced by RLS). */
async function Bookmarks({ searchParams }: { searchParams: Search }) {
  const user = await requireUser(bibleRoutes.bookmarks);
  const [params, locale, t] = await Promise.all([searchParams, getLocale(), getTranslations("Bible")]);
  const book = bookParam(params.book);
  const [result, saved] = await Promise.all([getBookmarks(user.id, book, pageParam(params.page)), getSavedCounts()]);
  if (!result) {
    return (
      <EmptyState icon={CircleAlert} tone="error" title={t("lists.failedTitle")}>
        {t("lists.failedText")}
      </EmptyState>
    );
  }
  const counts = (saved ?? []).filter((r) => r.bookmarks > 0).map((r) => ({ book: r.book, count: r.bookmarks }));
  return (
    <>
      {counts.length > 0 && (
        <SavedFilter action={getPathname({ href: bibleRoutes.bookmarks, locale })} counts={counts} book={book} />
      )}
      {result.items.length > 0 ? (
        <BookmarkList items={result.items} />
      ) : counts.length > 0 ? (
        <EmptyState icon={Bookmark} title={t("lists.emptyFilterTitle")}>
          {t("lists.emptyFilterText")}
        </EmptyState>
      ) : (
        <EmptyState
          icon={Bookmark}
          title={t("bookmarks.emptyTitle")}
          action={
            <ButtonLink href={bibleRoutes.home} size="default">
              {t("lists.browse")}
            </ButtonLink>
          }
        >
          {t("bookmarks.emptyText")}
        </EmptyState>
      )}
      <Pagination page={result.page} pages={result.pages} path={bibleRoutes.bookmarks} query={{ book }} />
    </>
  );
}

export default async function BookmarksPage({ searchParams }: PageProps<"/[locale]/bible/bookmarks">) {
  const t = await getTranslations("Bible.bookmarks");
  return (
    <>
      <SocialPageHeader title={t("title")} description={t("description")} />
      <Suspense fallback={<PanelSkeleton rows={4} />}>
        <Bookmarks searchParams={searchParams} />
      </Suspense>
    </>
  );
}
