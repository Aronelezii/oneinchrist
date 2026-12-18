import { History as HistoryIcon, CircleAlert } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { PanelSkeleton } from "@/components/account/account-ui";
import { Pagination } from "@/components/bible/pagination";
import { HistoryList } from "@/components/bible/saved-lists";
import { ButtonLink } from "@/components/shared/button-link";
import { EmptyState } from "@/components/social/empty-state";
import { SocialPageHeader } from "@/components/social/page-header";
import type { AppLocale } from "@/i18n/routing";
import { requireUser } from "@/lib/auth/session";
import { bibleRoutes } from "@/lib/bible/paths";
import { getHistory } from "@/lib/bible/queries";
import { pageParam } from "@/lib/bible/validation";
import { buildPrivatePageMetadata } from "@/lib/metadata";

export async function generateMetadata({ params }: PageProps<"/[locale]/bible/history">): Promise<Metadata> {
  const { locale } = await params;
  return buildPrivatePageMetadata({ locale: locale as AppLocale, page: "bibleHistory" });
}

type Search = PageProps<"/[locale]/bible/history">["searchParams"];

/** Only ever the signed-in member's own data (enforced by RLS). */
async function History({ searchParams }: { searchParams: Search }) {
  const user = await requireUser(bibleRoutes.history);
  const [params, t] = await Promise.all([searchParams, getTranslations("Bible")]);
  const result = await getHistory(user.id, pageParam(params.page));
  if (!result) {
    return (
      <EmptyState icon={CircleAlert} tone="error" title={t("lists.failedTitle")}>
        {t("lists.failedText")}
      </EmptyState>
    );
  }
  return (
    <>
      {result.items.length > 0 ? (
        <HistoryList items={result.items} />
      ) : (
        <EmptyState
          icon={HistoryIcon}
          title={t("history.emptyTitle")}
          action={
            <ButtonLink href={bibleRoutes.home} size="default">
              {t("lists.browse")}
            </ButtonLink>
          }
        >
          {t("history.emptyText")}
        </EmptyState>
      )}
      <Pagination page={result.page} pages={result.pages} path={bibleRoutes.history} />
    </>
  );
}

export default async function HistoryPage({ searchParams }: PageProps<"/[locale]/bible/history">) {
  const t = await getTranslations("Bible.history");
  return (
    <>
      <SocialPageHeader title={t("title")} description={t("description")} />
      <Suspense fallback={<PanelSkeleton rows={4} />}>
        <History searchParams={searchParams} />
      </Suspense>
    </>
  );
}
