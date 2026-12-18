import { NotebookPen, CircleAlert } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { PanelSkeleton } from "@/components/account/account-ui";
import { Pagination } from "@/components/bible/pagination";
import { SavedFilter } from "@/components/bible/saved-filter";
import { NoteList } from "@/components/bible/saved-lists";
import { ButtonLink } from "@/components/shared/button-link";
import { EmptyState } from "@/components/social/empty-state";
import { SocialPageHeader } from "@/components/social/page-header";
import { getPathname } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { requireUser } from "@/lib/auth/session";
import { bibleRoutes } from "@/lib/bible/paths";
import { bookParam, getNotes, getSavedCounts } from "@/lib/bible/queries";
import { defaultTranslationId } from "@/lib/bible/translations";
import { noteSearchParam, pageParam } from "@/lib/bible/validation";
import { buildPrivatePageMetadata } from "@/lib/metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]/bible/notes">): Promise<Metadata> {
  const { locale } = await params;
  return buildPrivatePageMetadata({ locale: locale as AppLocale, page: "bibleNotes" });
}

type Search = PageProps<"/[locale]/bible/notes">["searchParams"];

/** Only ever the signed-in member's own data (enforced by RLS). */
async function Notes({ searchParams }: { searchParams: Search }) {
  await requireUser(bibleRoutes.notes);
  const [params, locale, t] = await Promise.all([searchParams, getLocale(), getTranslations("Bible")]);
  const book = bookParam(params.book);
  const search = noteSearchParam(params.q);
  const [result, saved] = await Promise.all([getNotes({ book, search }, pageParam(params.page)), getSavedCounts()]);
  if (!result) {
    return (
      <EmptyState icon={CircleAlert} tone="error" title={t("lists.failedTitle")}>
        {t("lists.failedText")}
      </EmptyState>
    );
  }
  const counts = (saved ?? []).filter((r) => r.notes > 0).map((r) => ({ book: r.book, count: r.notes }));
  return (
    <>
      {counts.length > 0 && (
        <SavedFilter
          action={getPathname({ href: bibleRoutes.notes, locale })}
          counts={counts}
          book={book}
          search={search}
        />
      )}
      {result.items.length > 0 ? (
        <NoteList items={result.items} translation={defaultTranslationId} />
      ) : counts.length > 0 ? (
        <EmptyState icon={NotebookPen} title={t("lists.emptyFilterTitle")}>
          {t("lists.emptyFilterText")}
        </EmptyState>
      ) : (
        <EmptyState
          icon={NotebookPen}
          title={t("notes.emptyTitle")}
          action={
            <ButtonLink href={bibleRoutes.home} size="default">
              {t("lists.browse")}
            </ButtonLink>
          }
        >
          {t("notes.emptyText")}
        </EmptyState>
      )}
      <Pagination page={result.page} hasMore={result.hasMore} path={bibleRoutes.notes} query={{ book, q: search }} />
    </>
  );
}

export default async function NotesPage({ searchParams }: PageProps<"/[locale]/bible/notes">) {
  const t = await getTranslations("Bible.notes");
  return (
    <>
      <SocialPageHeader title={t("title")} description={t("description")} />
      <Suspense fallback={<PanelSkeleton rows={4} />}>
        <Notes searchParams={searchParams} />
      </Suspense>
    </>
  );
}
