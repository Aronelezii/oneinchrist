"use client";

import {
  Bookmark,
  Flag,
  Globe2,
  Heart,
  Lock,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Share2,
  ShieldAlert,
  Trash2,
  UserX,
  UsersRound,
  VolumeX,
} from "lucide-react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { UserAvatar } from "@/components/account/user-avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getPathname, Link, useRouter } from "@/i18n/navigation";
import {
  deletePostAction,
  setBlockAction,
  setBookmarkAction,
  setLikeAction,
  setMuteAction,
} from "@/lib/social/actions";
import type { PostView, Viewer } from "@/lib/social/types";
import type { SocialErrorKey } from "@/lib/social/validation";
import { accountRoutes, authRoutes, editPostPath, memberProfilePath, postPath, socialRoutes } from "@/lib/site";
import { cn } from "@/lib/utils";
import { ConfirmDialog } from "./confirm-dialog";
import { RelativeTime } from "./relative-time";
import { ReportDialog } from "./report-dialog";
import { RichText } from "./rich-text";
import { PassageLink } from "./passage-link";

const visibilityIcons = { public: Globe2, followers: UsersRound, private: Lock } as const;
const FEED_TEXT_LIMIT = 700;

export const loginHref = (next: string) => `${authRoutes.login}?next=${encodeURIComponent(next)}`;

const actionButton =
  "inline-flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-full px-3 font-heading text-sm font-semibold text-slate transition-colors hover:bg-canvas hover:text-navy focus-visible:ring-3 focus-visible:ring-blue/40 focus-visible:outline-none disabled:opacity-60";

/**
 * A post in a feed or on its own page. Likes and bookmarks update at once and
 * roll back if the server refuses; counts always come from the database.
 */
export function PostCard({
  post,
  viewer,
  variant = "feed",
  onRemoved,
  headingLevel = 2,
}: {
  post: PostView;
  viewer: Viewer;
  variant?: "feed" | "detail";
  /** Called after the post is deleted, or its author muted or blocked. */
  onRemoved?: (postId: string, reason: "deleted" | "muted" | "blocked") => void;
  headingLevel?: 2 | 3;
}) {
  const t = useTranslations("Social");
  const locale = useLocale();
  const router = useRouter();
  const [liked, setLiked] = useState(post.likedByMe);
  const [likeCount, setLikeCount] = useState(post.likeCount);
  const [saved, setSaved] = useState(post.bookmarkedByMe);
  const [message, setMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [confirm, setConfirm] = useState<"delete" | "block" | null>(null);
  const [pending, startTransition] = useTransition();

  const href = postPath(post.id);
  const authorName = post.author.name || t("post.formerMember");
  const authorHref = post.author.username ? memberProfilePath(post.author.username) : null;
  const VisibilityIcon = visibilityIcons[post.visibility];
  const Heading = `h${headingLevel}` as const;
  const truncated = variant === "feed" && post.content.length > FEED_TEXT_LIMIT;
  const text = truncated ? `${post.content.slice(0, FEED_TEXT_LIMIT).trimEnd()}…` : post.content;

  const showError = (key: SocialErrorKey) => setMessage(t(`errors.${key}`));

  function toggleLike() {
    if (!viewer) return router.push(loginHref(href));
    const next = !liked;
    setLiked(next);
    setLikeCount((c) => Math.max(0, c + (next ? 1 : -1)));
    startTransition(async () => {
      const result = await setLikeAction(post.id, next);
      if (result.ok) {
        setLikeCount(result.likeCount);
      } else {
        setLiked(!next);
        setLikeCount((c) => Math.max(0, c + (next ? -1 : 1)));
        showError(result.error);
      }
    });
  }

  function toggleSave() {
    if (!viewer) return router.push(loginHref(href));
    const next = !saved;
    setSaved(next);
    startTransition(async () => {
      const result = await setBookmarkAction(post.id, next);
      if (!result.ok) {
        setSaved(!next);
        showError(result.error);
      } else {
        setMessage(next ? t("post.savedMessage") : t("post.unsavedMessage"));
      }
    });
  }

  async function share() {
    const url = `${window.location.origin}${getPathname({ href, locale })}`;
    try {
      if (navigator.share) {
        await navigator.share({ url, title: t("post.shareTitle", { name: authorName }) });
        return;
      }
      await navigator.clipboard.writeText(url);
      setMessage(t("post.copied"));
    } catch (error) {
      if ((error as Error)?.name !== "AbortError") setMessage(t("post.copyFailed"));
    }
  }

  function remove() {
    startTransition(async () => {
      const result = await deletePostAction(post.id);
      setConfirm(null);
      if (!result.ok) return showError(result.error);
      if (onRemoved) onRemoved(post.id, "deleted");
      else router.push(socialRoutes.feed);
    });
  }

  function mute() {
    startTransition(async () => {
      const result = await setMuteAction(post.author.id, true);
      if (!result.ok) return showError(result.error);
      onRemoved?.(post.id, "muted");
      if (!onRemoved) setMessage(t("post.mutedMessage", { name: authorName }));
    });
  }

  function block() {
    startTransition(async () => {
      const result = await setBlockAction(post.author.id, true);
      setConfirm(null);
      if (!result.ok) return showError(result.error);
      if (onRemoved) onRemoved(post.id, "blocked");
      else router.push(socialRoutes.feed);
    });
  }

  return (
    <article
      aria-labelledby={`post-${post.id}-author`}
      className={cn(
        "rounded-2xl border border-line bg-white shadow-soft",
        post.kind === "bible_verse" && "border-t-[3px] border-t-gold",
        post.kind === "testimony" && "border-t-[3px] border-t-blue",
      )}
    >
      <div className="p-5 sm:p-6">
        {post.status !== "published" && (
          <div className="mb-4 flex gap-3 rounded-xl border border-destructive/25 bg-destructive/6 px-4 py-3 text-sm leading-6 text-destructive">
            <ShieldAlert aria-hidden="true" className="mt-0.5 size-4.5 shrink-0" />
            <p>
              <span className="font-heading font-bold">{t(`post.status.${post.status}`)}</span>{" "}
              {t.rich("post.statusHint", {
                link: (chunks) => (
                  <Link href={accountRoutes.settingsSafety} className="font-semibold underline underline-offset-2">
                    {chunks}
                  </Link>
                ),
              })}
            </p>
          </div>
        )}

        <header className="flex items-start gap-3">
          {authorHref ? (
            <Link href={authorHref} tabIndex={-1} aria-hidden="true" className="shrink-0">
              <UserAvatar url={post.author.avatarUrl} name={authorName} size={44} />
            </Link>
          ) : (
            <UserAvatar url={post.author.avatarUrl} name={authorName} size={44} />
          )}
          <div className="min-w-0 flex-1">
            <Heading id={`post-${post.id}-author`} className="flex flex-wrap items-baseline gap-x-2 leading-6">
              {authorHref ? (
                <Link href={authorHref} className="truncate font-heading font-bold text-navy hover:underline">
                  {authorName}
                </Link>
              ) : (
                <span className="truncate font-heading font-bold text-navy">{authorName}</span>
              )}
              {post.author.username && <span className="truncate text-sm font-normal text-slate">@{post.author.username}</span>}
            </Heading>
            <p className="flex flex-wrap items-center gap-x-1.5 text-sm text-slate">
              <Link href={href} className="hover:text-navy hover:underline">
                <RelativeTime value={post.createdAt} />
              </Link>
              {post.editedAt && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{t("post.edited")}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1" title={t(`visibility.${post.visibility}`)}>
                <VisibilityIcon aria-hidden="true" className="size-3.5" />
                <span className="sr-only">{t("post.visibleTo", { visibility: t(`visibility.${post.visibility}`) })}</span>
              </span>
            </p>
          </div>
          <PostMenu
            post={post}
            viewer={viewer}
            onEdit={() => router.push(editPostPath(post.id))}
            onDelete={() => setConfirm("delete")}
            onReport={() => (viewer ? setReportOpen(true) : router.push(loginHref(href)))}
            onMute={mute}
            onBlock={() => setConfirm("block")}
          />
        </header>

        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            href={`${socialRoutes.explore}?category=${post.category}`}
            className="inline-flex items-center rounded-full bg-canvas px-3 py-1 font-heading text-xs font-semibold text-blue transition-colors hover:bg-navy/5"
          >
            {t(`categories.${post.category}`)}
          </Link>
          {(post.kind === "testimony" || post.kind === "bible_verse") && (
            <span className="inline-flex items-center rounded-full bg-gold-soft/70 px-3 py-1 font-heading text-xs font-semibold text-[#7a5f22]">
              {t(`kinds.${post.kind}`)}
            </span>
          )}
        </div>

        {post.kind === "bible_verse" && post.verseReference ? (
          <figure className="mt-4">
            {post.content && (
              <blockquote>
                <RichText text={text} className="font-serif text-[1.15rem] leading-8 text-ink italic" />
              </blockquote>
            )}
            <figcaption className="mt-2 font-heading text-sm font-bold tracking-wide text-[#7a5f22]">
              — {post.verseReference}
            </figcaption>
            <PassageLink reference={post.verseReference} />
          </figure>
        ) : (
          <>
            {post.verseReference && (
              <div className="mt-4">
                <p className="font-heading text-sm font-bold text-[#7a5f22]">{post.verseReference}</p>
                <PassageLink reference={post.verseReference} />
              </div>
            )}
            {post.content && <RichText text={text} className="mt-3 text-[1.02rem] leading-7 text-ink" />}
          </>
        )}
        {truncated && (
          <Link href={href} className="mt-2 inline-block font-heading text-sm font-semibold text-blue hover:underline">
            {t("post.readMore")}
          </Link>
        )}
      </div>

      {post.media.length > 0 && <PostMedia media={post.media} variant={variant} />}

      <footer className="flex items-center justify-between gap-1 border-t border-line px-3 py-1.5 sm:px-4">
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={toggleLike}
            aria-pressed={viewer ? liked : undefined}
            disabled={pending}
            className={cn(actionButton, liked && "text-[#b4234a] hover:text-[#b4234a]")}
          >
            <Heart aria-hidden="true" className={cn("size-4.5", liked && "fill-current")} />
            <span className="sr-only">{liked ? t("post.unlike") : t("post.like")}</span>
            <span aria-hidden="true">{likeCount}</span>
            <span className="sr-only">{t("post.likes", { count: likeCount })}</span>
          </button>
          <Link href={variant === "detail" ? "#comments" : `${href}#comments`} className={actionButton}>
            <MessageCircle aria-hidden="true" className="size-4.5" />
            <span aria-hidden="true">{post.commentCount}</span>
            <span className="sr-only">{t("post.comments", { count: post.commentCount })}</span>
          </Link>
        </div>
        <div className="flex items-center gap-0.5">
          <button type="button" onClick={share} className={actionButton}>
            <Share2 aria-hidden="true" className="size-4.5" />
            <span className="sr-only">{t("post.share")}</span>
          </button>
          <button
            type="button"
            onClick={toggleSave}
            aria-pressed={viewer ? saved : undefined}
            disabled={pending}
            className={cn(actionButton, saved && "text-navy")}
          >
            <Bookmark aria-hidden="true" className={cn("size-4.5", saved && "fill-current")} />
            <span className="sr-only">{saved ? t("post.unsave") : t("post.save")}</span>
          </button>
        </div>
      </footer>
      <p role="status" aria-live="polite" className={cn("px-5 pb-3 text-sm text-slate sm:px-6", !message && "sr-only")}>
        {message}
      </p>

      <ReportDialog target={{ type: "post", id: post.id }} open={reportOpen} onOpenChange={setReportOpen} />
      <ConfirmDialog
        open={confirm === "delete"}
        onOpenChange={(open) => setConfirm(open ? "delete" : null)}
        title={t("post.deleteTitle")}
        description={t("post.deleteText")}
        confirmLabel={t("post.delete")}
        onConfirm={remove}
        pending={pending}
      />
      <ConfirmDialog
        open={confirm === "block"}
        onOpenChange={(open) => setConfirm(open ? "block" : null)}
        title={t("safety.blockTitle", { name: authorName })}
        description={t("safety.blockText")}
        confirmLabel={t("safety.block")}
        onConfirm={block}
        pending={pending}
      />
    </article>
  );
}

function PostMenu({
  post,
  viewer,
  onEdit,
  onDelete,
  onReport,
  onMute,
  onBlock,
}: {
  post: PostView;
  viewer: Viewer;
  onEdit: () => void;
  onDelete: () => void;
  onReport: () => void;
  onMute: () => void;
  onBlock: () => void;
}) {
  const t = useTranslations("Social.post");
  const name = post.author.username ? `@${post.author.username}` : post.author.name;
  const item = "gap-3 rounded-xl px-3 py-2.5 font-heading text-sm font-semibold text-navy focus:bg-canvas";
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={t("moreActions")}
        className="-mt-1 -mr-2 flex size-10 shrink-0 items-center justify-center rounded-full text-slate transition-colors hover:bg-canvas hover:text-navy focus-visible:ring-3 focus-visible:ring-blue/40 focus-visible:outline-none"
      >
        <MoreHorizontal aria-hidden="true" className="size-5" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60 rounded-2xl border border-line p-1.5 shadow-lift ring-0">
        {post.isOwn ? (
          <>
            {post.status === "published" && (
              <DropdownMenuItem className={item} onClick={onEdit}>
                <Pencil aria-hidden="true" className="size-4 text-slate" />
                {t("edit")}
              </DropdownMenuItem>
            )}
            <DropdownMenuItem className={item} variant="destructive" onClick={onDelete}>
              <Trash2 aria-hidden="true" className="size-4" />
              {t("delete")}
            </DropdownMenuItem>
          </>
        ) : (
          <>
            <DropdownMenuItem className={item} onClick={onReport}>
              <Flag aria-hidden="true" className="size-4 text-slate" />
              {t("report")}
            </DropdownMenuItem>
            {viewer && (
              <>
                <DropdownMenuSeparator className="my-1 bg-line" />
                <DropdownMenuItem className={item} onClick={onMute}>
                  <VolumeX aria-hidden="true" className="size-4 text-slate" />
                  {t("mute", { name })}
                </DropdownMenuItem>
                <DropdownMenuItem className={item} variant="destructive" onClick={onBlock}>
                  <UserX aria-hidden="true" className="size-4" />
                  {t("block", { name })}
                </DropdownMenuItem>
              </>
            )}
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function PostMedia({ media, variant }: { media: PostView["media"]; variant: "feed" | "detail" }) {
  const t = useTranslations("Social.post");
  const single = media.length === 1;
  return (
    <div className={cn("grid gap-0.5 overflow-hidden", single ? "grid-cols-1" : "grid-cols-2")}>
      {media.map((item, i) => {
        const width = item.width ?? 1200;
        const height = item.height ?? 900;
        return (
          <a
            key={item.path}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "relative block bg-canvas focus-visible:ring-3 focus-visible:ring-blue/40 focus-visible:outline-none focus-visible:ring-inset",
              media.length === 3 && i === 0 && "row-span-2",
            )}
          >
            <Image
              src={item.url}
              alt={item.alt ?? ""}
              width={width}
              height={height}
              unoptimized
              loading="lazy"
              sizes="(min-width: 1024px) 640px, 100vw"
              className={cn(
                "w-full object-cover",
                single
                  ? variant === "detail"
                    ? "max-h-[80vh] object-contain"
                    : "max-h-[32rem]"
                  : "h-full max-h-80 min-h-40",
              )}
            />
            <span className="sr-only">{t("openImage", { index: i + 1, total: media.length })}</span>
          </a>
        );
      })}
    </div>
  );
}
