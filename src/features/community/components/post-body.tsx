import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { ArrowLink } from "@/components/shared/arrow-link";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import type { Post } from "../types/community";
import { isGuarded, postHref } from "../utils/posts";
import { PostImage } from "./post-image";

type PostBodyProps = {
  post: Post;
  /** On the post's own page: everything is shown and the title is the page's h1. */
  full?: boolean;
};

function Title({ post, full, className, children }: PostBodyProps & { className?: string; children: ReactNode }) {
  if (full) return <h1 className={className}>{children}</h1>;
  return (
    <h2 className={className}>
      <Link href={postHref(post)} className="underline-offset-4 hover:underline">
        {children}
      </Link>
    </h2>
  );
}

/** Each kind of post has its own treatment, so a verse, a story and a request never look alike. */
export function PostBody({ post, full = false }: PostBodyProps) {
  const t = useTranslations("CommunityApp");

  switch (post.kind) {
    case "verse":
      return (
        <div className="grid gap-4">
          <figure className="rounded-lg rounded-ss-none bg-surface-muted px-6 py-7 sm:px-8">
            <blockquote className="font-scripture text-heading-3 font-normal tracking-normal text-forest sm:text-heading-2 sm:font-normal sm:tracking-normal">
              {post.body}
            </blockquote>
            <figcaption className="mt-3 text-body-sm">{post.reference}</figcaption>
          </figure>
          {post.reflection && <p>{post.reflection}</p>}
        </div>
      );

    case "testimony":
      return (
        <div className="on-dark overflow-hidden rounded-lg rounded-ee-[4rem] bg-forest text-on-dark">
          {post.image && <PostImage image={post.image} className="aspect-2/1" />}
          <div className="p-6 sm:p-8">
            <p className="text-body-sm text-sage">{t(`testimonyCategories.${post.category}`)}</p>
            <Title post={post} className="mt-2 text-heading-1">
              {post.title}
            </Title>
            <p className="mt-3 line-clamp-3 text-on-dark-muted">{post.body}</p>
            <ArrowLink href={postHref(post)} className="mt-3 text-body-sm">
              {t("post.readTestimony")}
            </ArrowLink>
          </div>
        </div>
      );

    case "prayer": {
      const guarded = isGuarded(post) && !full;
      return (
        <div>
          <p className="text-body-sm text-green">{t(`prayerCategories.${post.category}`)}</p>
          <Title post={post} full={full} className={cn("mt-1", full ? "text-heading-1" : "text-heading-2")}>
            {post.title}
          </Title>
          {guarded ? (
            <>
              <p className="mt-2 text-body-sm text-ink-muted">{t("post.guarded")}</p>
              <ArrowLink href={postHref(post)} className="text-body-sm text-primary">
                {t("post.openRequest")}
              </ArrowLink>
            </>
          ) : (
            <p className={cn("mt-3 whitespace-pre-line", full && "text-body-lg")}>{post.body}</p>
          )}
        </div>
      );
    }

    case "question":
      return (
        <div>
          <Title post={post} full={full} className={full ? "text-heading-1" : "text-heading-2"}>
            {post.title}
          </Title>
          <p className={cn("mt-3 whitespace-pre-line", full && "text-body-lg")}>{post.body}</p>
          {post.image && <PostImage image={post.image} className="mt-4 aspect-3/2 rounded-lg" />}
        </div>
      );

    default:
      return (
        <div className="grid gap-4">
          <p className={cn("whitespace-pre-line", post.kind === "encouragement" ? "text-heading-3 font-medium text-forest" : full && "text-body-lg")}>
            {post.body}
          </p>
          {post.image && <PostImage image={post.image} className="aspect-3/2 rounded-lg" />}
        </div>
      );
  }
}
