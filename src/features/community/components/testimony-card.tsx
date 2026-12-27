import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { getMember } from "../data";
import type { Testimony } from "../types/community";
import { countComments, countReactions, postHref } from "../utils/posts";
import { MemberPicture } from "./member-picture";
import { PostImage } from "./post-image";
import { PostTime } from "./post-time";

export type TestimonyCardProps = {
  post: Testimony;
  /** "lead" for the first featured story; "row" for the list. */
  variant?: "lead" | "tile" | "row";
};

/** A way into a story. The whole card is the link; reacting happens on the story's page. */
export function TestimonyCard({ post, variant = "row" }: TestimonyCardProps) {
  const t = useTranslations("CommunityApp");
  const author = getMember(post.author)!;
  const lead = variant === "lead";
  return (
    <article
      className={cn(
        "group relative",
        lead && "on-dark overflow-hidden rounded-lg rounded-ee-[5rem] bg-forest text-on-dark",
        variant === "row" && "flex items-start gap-5 border-t py-6",
      )}
    >
      {post.image && (
        <PostImage
          image={post.image}
          className={cn(lead ? "aspect-2/1" : variant === "tile" ? "aspect-3/2 rounded-lg" : "order-last size-24 shrink-0 rounded-md sm:size-32")}
        />
      )}
      <div className={cn("min-w-0 flex-1", lead && "p-6 sm:p-9", variant === "tile" && "pt-4")}>
        <p className={cn("text-body-sm", lead ? "text-sage" : "text-primary")}>{t(`testimonyCategories.${post.category}`)}</p>
        <h3 className={cn("mt-1", lead ? "text-heading-1" : "text-heading-3")}>
          <Link href={postHref(post)} className="underline-offset-4 group-hover:underline after:absolute after:inset-0">
            {post.title}
          </Link>
        </h3>
        <p className={cn("mt-2 line-clamp-2", lead ? "text-on-dark-muted" : "text-body-sm text-ink-muted")}>{post.body}</p>
        <div className={cn("mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-caption", lead ? "text-on-dark-muted" : "text-ink-muted")}>
          <MemberPicture member={author} size="sm" />
          <span className={cn("font-medium", lead ? "text-on-dark" : "text-ink")}>{author.name}</span>
          <PostTime at={post.publishedAt} local={post.local} />
          <span>{t("testimonyCard.activity", { reactions: countReactions(post), comments: countComments(post.comments) })}</span>
          <span>{t(post.local ? "demo.yours" : "demo.example")}</span>
        </div>
      </div>
    </article>
  );
}
