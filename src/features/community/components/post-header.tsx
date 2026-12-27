import { CircleHelp, HandHeart, Lock, MessageSquareText, Quote, ScrollText, Sun, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { getMember } from "../data";
import type { Post, PostKind } from "../types/community";
import { isPrayer, isTestimony, memberHref, postHref } from "../utils/posts";
import { MemberPicture } from "./member-picture";
import { PostTime } from "./post-time";

const kindIcons: Record<PostKind, LucideIcon> = {
  general: MessageSquareText, testimony: ScrollText, prayer: HandHeart, verse: Quote, encouragement: Sun, question: CircleHelp,
};

/** Who wrote it, when, and what kind of post it is. */
export function PostHeader({ post, end }: { post: Post; end?: ReactNode }) {
  const t = useTranslations("CommunityApp");
  const author = post.author ? (getMember(post.author) ?? null) : null;
  const Icon = kindIcons[post.kind];
  const story = isTestimony(post) || isPrayer(post);
  return (
    <header className="flex items-start gap-3">
      <MemberPicture member={author} />
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-baseline gap-x-2">
          {author ? (
            <>
              <Link href={memberHref(author.id)} className="py-1 font-semibold underline-offset-4 hover:underline">
                {author.name}
              </Link>
              <span className="truncate text-body-sm text-ink-muted">{`@${author.id}`}</span>
            </>
          ) : (
            <span className="font-semibold">{t("post.anonymous")}</span>
          )}
        </p>
        <p className="flex flex-wrap items-center gap-x-3 text-caption text-ink-muted [&_svg]:size-3.5">
          <Link href={postHref(post)} className="underline-offset-4 hover:underline">
            <PostTime at={post.publishedAt} local={post.local} />
          </Link>
          <span className="inline-flex items-center gap-1">
            <Icon aria-hidden="true" />
            {t(`kinds.${post.kind}`)}
          </span>
          {isPrayer(post) && post.visibility === "community" && (
            <span className="inline-flex items-center gap-1">
              <Lock aria-hidden="true" />
              {t("post.communityOnly")}
            </span>
          )}
          {(post.local || story) && <span>{t(post.local ? "demo.yours" : "demo.example")}</span>}
        </p>
      </div>
      {end}
    </header>
  );
}
