import { ArrowLeft, FileQuestion } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { ButtonLink } from "@/components/shared/button-link";
import { CommentSection } from "@/components/social/comment-section";
import { EmptyState } from "@/components/social/empty-state";
import { FeedSkeleton } from "@/components/social/feed-skeleton";
import { PostCard } from "@/components/social/post-card";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { buildPrivatePageMetadata } from "@/lib/metadata";
import { getComments, getPost, isUuid } from "@/lib/social/queries";
import { getViewer } from "@/lib/social/viewer";
import { authRoutes, socialRoutes } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/community/post/[id]">): Promise<Metadata> {
  const { locale } = await params;
  // Posts are not indexed: members choose an audience for people, not for
  // search engines. The page title is set below once the post is loaded.
  return buildPrivatePageMetadata({ locale: locale as AppLocale, page: "post" });
}

async function PostDetail({ params }: { params: PageProps<"/[locale]/community/post/[id]">["params"] }) {
  const { id } = await params;
  const [viewer, post, t] = await Promise.all([
    getViewer(),
    isUuid(id) ? getPost(id) : Promise.resolve(null),
    getTranslations("Social.postPage"),
  ]);

  if (!post) {
    return (
      <EmptyState
        icon={FileQuestion}
        title={t("notFoundTitle")}
        action={
          <>
            <ButtonLink href={socialRoutes.feed} size="default" variant="outline">
              {t("backToFeed")}
            </ButtonLink>
            {!viewer && (
              <ButtonLink href={`${authRoutes.login}?next=${encodeURIComponent(`/community/post/${id}`)}`} size="default">
                {t("login")}
              </ButtonLink>
            )}
          </>
        }
      >
        {t("notFoundText")}
      </EmptyState>
    );
  }

  const comments = await getComments(post.id);
  const excerpt = (post.verseReference ?? post.content).replace(/\s+/g, " ").slice(0, 60);
  return (
    <>
      <title>{t("documentTitle", { name: post.author.name, excerpt })}</title>
      <div className="space-y-5">
        <PostCard post={post} viewer={viewer} variant="detail" headingLevel={2} />
        <CommentSection postId={post.id} initial={comments} viewer={viewer} commentCount={post.commentCount} />
      </div>
    </>
  );
}

export default async function PostPage({ params }: PageProps<"/[locale]/community/post/[id]">) {
  const t = await getTranslations("Social.postPage");
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="sr-only">{t("title")}</h1>
      <Link
        href={socialRoutes.feed}
        className="mb-4 inline-flex items-center gap-2 rounded-full px-3 py-2 font-heading text-sm font-semibold text-navy hover:bg-white"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        {t("backToFeed")}
      </Link>
      <Suspense fallback={<FeedSkeleton count={1} />}>
        <PostDetail params={params} />
      </Suspense>
    </div>
  );
}
