"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { getMember } from "../data";
import { currentMemberId } from "../data/demo-members";
import type { Reaction, Testimony } from "../types/community";
import { memberHref } from "../utils/posts";
import { CommentSection } from "./comment-section";
import { CreateButton } from "./create-button";
import { FollowButton } from "./follow-button";
import { MemberPicture } from "./member-picture";
import { PostActions } from "./post-actions";
import { PostImage } from "./post-image";
import { PostMenu } from "./post-menu";
import { PostTime } from "./post-time";

/** A testimony set to be read: like an article, not like a post. */
export function TestimonyArticle({ post, reaction, saved }: { post: Testimony; reaction?: Reaction; saved: boolean }) {
  const t = useTranslations("CommunityApp");
  const author = getMember(post.author)!;
  return (
    <article>
      <header>
        <p className="flex flex-wrap gap-x-3 text-body-sm text-ink-muted">
          <span className="font-medium text-primary">{t(`testimonyCategories.${post.category}`)}</span>
          <PostTime at={post.publishedAt} local={post.local} full />
          <span>{t(post.local ? "demo.yours" : "demo.example")}</span>
        </p>
        <h1 className="mt-3 text-title">{post.title}</h1>
        <div className="mt-6 flex items-center gap-3">
          <MemberPicture member={author} />
          <div className="min-w-0 flex-1">
            <Link href={memberHref(author.id)} className="font-semibold underline-offset-4 hover:underline">
              {author.name}
            </Link>
            <p className="truncate text-body-sm text-ink-muted">{`@${author.id}`}</p>
          </div>
          {author.id !== currentMemberId && <FollowButton member={author} />}
          <PostMenu post={post} />
        </div>
      </header>
      {post.image && <PostImage image={post.image} className="-mx-5 mt-8 aspect-16/9 sm:mx-0 sm:rounded-lg sm:rounded-ee-[5rem]" />}
      <div className="mt-8 max-w-reading text-body-lg whitespace-pre-line">{post.body}</div>
      <div className="mt-8 border-y py-1">
        <PostActions post={post} reaction={reaction} saved={saved} />
      </div>
      <div className="mt-8">
        <CommentSection post={post} headingLevel="h2" />
      </div>
      <section className="mt-12 rounded-lg bg-sage-soft p-6 text-forest sm:p-8">
        <h2 className="text-heading-2">{t("testimonies.ctaTitle")}</h2>
        <p className="mt-2">{t("testimonies.ctaBody")}</p>
        <CreateButton kind="testimony" className="mt-5">
          {t("createLabels.testimony")}
        </CreateButton>
      </section>
    </article>
  );
}
