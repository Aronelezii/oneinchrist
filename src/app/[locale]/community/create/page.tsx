import { UserRoundPen } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { PanelSkeleton } from "@/components/account/account-ui";
import { ButtonLink } from "@/components/shared/button-link";
import { Composer } from "@/components/social/composer";
import { EmptyState } from "@/components/social/empty-state";
import { SocialPageHeader } from "@/components/social/page-header";
import type { AppLocale } from "@/i18n/routing";
import { requireUser } from "@/lib/auth/session";
import { buildPrivatePageMetadata } from "@/lib/metadata";
import { postCategories } from "@/lib/social/constants";
import { categoryParam } from "@/lib/social/queries";
import { getViewer } from "@/lib/social/viewer";
import { accountRoutes, socialRoutes } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/community/create">): Promise<Metadata> {
  const { locale } = await params;
  return buildPrivatePageMetadata({ locale: locale as AppLocale, page: "create" });
}

async function CreatePost({ searchParams }: { searchParams: PageProps<"/[locale]/community/create">["searchParams"] }) {
  await requireUser(socialRoutes.create);
  const [viewer, params, t] = await Promise.all([getViewer(), searchParams, getTranslations("Social.composer")]);
  if (!viewer) return null;
  if (!viewer.username) {
    return (
      <EmptyState
        icon={UserRoundPen}
        title={t("needUsernameTitle")}
        action={
          <ButtonLink href={accountRoutes.settingsProfile} size="default">
            {t("needUsernameCta")}
          </ButtonLink>
        }
      >
        {t("needUsernameText")}
      </EmptyState>
    );
  }
  if (viewer.restrictedUntil) {
    return (
      <EmptyState icon={UserRoundPen} title={t("restrictedTitle")} tone="error">
        {t("restrictedText", { date: new Date(viewer.restrictedUntil) })}
      </EmptyState>
    );
  }
  return <Composer viewer={viewer} initialCategory={categoryParam(params.category, postCategories)} />;
}

export default async function CreatePostPage({ searchParams }: PageProps<"/[locale]/community/create">) {
  const t = await getTranslations("Social.composer");
  return (
    <div className="mx-auto max-w-2xl">
      <SocialPageHeader title={t("title")} description={t("description")} />
      <Suspense fallback={<PanelSkeleton rows={5} />}>
        <CreatePost searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
