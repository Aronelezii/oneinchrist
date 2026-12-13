import { Compass, PenSquare, UsersRound } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { ButtonLink } from "@/components/shared/button-link";
import { EmptyState } from "@/components/social/empty-state";
import { FeedSection } from "@/components/social/feed-section";
import { FeedSkeleton } from "@/components/social/feed-skeleton";
import { FeedTabs } from "@/components/social/feed-tabs";
import { SocialPageHeader } from "@/components/social/page-header";
import { requireUser } from "@/lib/auth/session";
import type { FeedTab } from "@/lib/social/constants";
import { getViewer } from "@/lib/social/viewer";
import { authRoutes, socialRoutes } from "@/lib/site";

/** Shared body of /community, /community/latest and /community/following. */
export async function FeedPage({ tab }: { tab: FeedTab | "auto" }) {
  const t = await getTranslations("Social.feed");
  return (
    <>
      <SocialPageHeader
        title={t("title")}
        description={t("description")}
      />
      <Suspense fallback={<FeedSkeleton />}>
        <Feed tab={tab} />
      </Suspense>
    </>
  );
}

async function Feed({ tab }: { tab: FeedTab | "auto" }) {
  if (tab === "following") await requireUser(socialRoutes.following);
  const [viewer, t] = await Promise.all([getViewer(), getTranslations("Social.feed")]);
  const current: FeedTab = tab === "auto" ? (viewer ? "for_you" : "latest") : tab;

  const empty =
    current === "following" ? (
      <EmptyState
        icon={UsersRound}
        title={t("emptyFollowingTitle")}
        action={
          <ButtonLink href={socialRoutes.explore} size="default" variant="outline">
            <Compass aria-hidden="true" />
            {t("exploreCta")}
          </ButtonLink>
        }
      >
        {t("emptyFollowingText")}
      </EmptyState>
    ) : (
      <EmptyState
        icon={PenSquare}
        title={t("emptyTitle")}
        action={
          <ButtonLink href={viewer ? socialRoutes.create : authRoutes.register} size="default">
            {viewer ? t("emptyCta") : t("joinCta")}
          </ButtonLink>
        }
      >
        {t("emptyText")}
      </EmptyState>
    );

  return (
    <>
      {viewer ? (
        <FeedTabs current={current} />
      ) : (
        <div className="mb-5 rounded-2xl border border-gold/40 bg-white p-5 shadow-soft sm:p-6">
          <p className="font-heading font-bold text-navy">{t("visitorTitle")}</p>
          <p className="mt-1.5 leading-7 text-slate">{t("visitorText")}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <ButtonLink href={authRoutes.register} size="sm">
              {t("joinCta")}
            </ButtonLink>
            <ButtonLink href={`${authRoutes.login}?next=${socialRoutes.feed}`} size="sm" variant="outline">
              {t("loginCta")}
            </ButtonLink>
          </div>
        </div>
      )}
      <FeedSection request={{ feed: current }} viewer={viewer} empty={empty} />
    </>
  );
}
