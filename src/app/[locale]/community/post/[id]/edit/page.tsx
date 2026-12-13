import { FileQuestion } from "lucide-react";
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
import { getPost, isUuid } from "@/lib/social/queries";
import { getViewer } from "@/lib/social/viewer";
import { editPostPath, socialRoutes } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/community/post/[id]/edit">): Promise<Metadata> {
  const { locale } = await params;
  return buildPrivatePageMetadata({ locale: locale as AppLocale, page: "editPost" });
}

async function EditPost({ params }: { params: PageProps<"/[locale]/community/post/[id]/edit">["params"] }) {
  const { id } = await params;
  await requireUser(editPostPath(id));
  const [viewer, post, t] = await Promise.all([
    getViewer(),
    isUuid(id) ? getPost(id) : Promise.resolve(null),
    getTranslations("Social.composer"),
  ]);
  // Only the author may edit, and only a published post. The database
  // enforces the same rule; this just shows a clear message.
  if (!viewer || !post || !post.isOwn || post.status !== "published") {
    return (
      <EmptyState
        icon={FileQuestion}
        title={t("cannotEditTitle")}
        action={
          <ButtonLink href={socialRoutes.feed} size="default" variant="outline">
            {t("backToFeed")}
          </ButtonLink>
        }
      >
        {t("cannotEditText")}
      </EmptyState>
    );
  }
  return <Composer viewer={viewer} post={post} />;
}

export default async function EditPostPage({ params }: PageProps<"/[locale]/community/post/[id]/edit">) {
  const t = await getTranslations("Social.composer");
  return (
    <div className="mx-auto max-w-2xl">
      <SocialPageHeader title={t("editTitle")} />
      <Suspense fallback={<PanelSkeleton rows={5} />}>
        <EditPost params={params} />
      </Suspense>
    </div>
  );
}
