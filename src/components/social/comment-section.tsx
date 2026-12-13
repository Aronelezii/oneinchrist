"use client";

import { Flag, Loader2, MoreHorizontal, Pencil, Reply, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState, useTransition } from "react";
import { UserAvatar } from "@/components/account/user-avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link } from "@/i18n/navigation";
import { addCommentAction, deleteCommentAction, editCommentAction, loadCommentsAction } from "@/lib/social/actions";
import { socialLimits } from "@/lib/social/constants";
import type { CommentView, Viewer } from "@/lib/social/types";
import type { SocialErrorKey } from "@/lib/social/validation";
import { accountRoutes, memberProfilePath, postPath } from "@/lib/site";
import { cn } from "@/lib/utils";
import { ConfirmDialog } from "./confirm-dialog";
import { loginHref } from "./post-card";
import { RelativeTime } from "./relative-time";
import { ReportDialog } from "./report-dialog";
import { RichText } from "./rich-text";

type Thread = { comment: CommentView; replies: CommentView[]; repliesCursor: string | null };

function toThreads(comments: CommentView[]): Thread[] {
  const threads = new Map<string, Thread>();
  for (const c of comments) if (!c.parentId) threads.set(c.id, { comment: c, replies: [], repliesCursor: null });
  for (const c of comments) if (c.parentId) threads.get(c.parentId)?.replies.push(c);
  return [...threads.values()];
}

/**
 * Comments with one level of replies. New comments appear after the server
 * has saved them (no optimistic insert), so what you see is what was stored.
 */
export function CommentSection({
  postId,
  initial,
  viewer,
  commentCount,
}: {
  postId: string;
  initial: { comments: CommentView[]; nextCursor: string | null };
  viewer: Viewer;
  commentCount: number;
}) {
  const t = useTranslations("Social.comments");
  const [threads, setThreads] = useState(() => toThreads(initial.comments));
  const [cursor, setCursor] = useState(initial.nextCursor);
  const [count, setCount] = useState(commentCount);
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [pending, startTransition] = useTransition();

  function added(comment: CommentView) {
    setCount((c) => c + 1);
    setReplyTo(null);
    setThreads((list) =>
      comment.parentId
        ? list.map((th) =>
            th.comment.id === comment.parentId
              ? { ...th, replies: [...th.replies, comment], comment: { ...th.comment, replyCount: th.comment.replyCount + 1 } }
              : th,
          )
        : [...list, { comment, replies: [], repliesCursor: null }],
    );
  }

  function changed(updated: CommentView) {
    setThreads((list) =>
      list.map((th) =>
        th.comment.id === updated.id
          ? { ...th, comment: updated }
          : { ...th, replies: th.replies.map((r) => (r.id === updated.id ? updated : r)) },
      ),
    );
  }

  function removed(comment: CommentView) {
    setThreads((list) =>
      comment.parentId
        ? list.map((th) =>
            th.comment.id === comment.parentId
              ? {
                  ...th,
                  replies: th.replies.filter((r) => r.id !== comment.id),
                  comment: { ...th.comment, replyCount: Math.max(0, th.comment.replyCount - 1) },
                }
              : th,
          )
        : list.filter((th) => th.comment.id !== comment.id),
    );
    setCount((c) => Math.max(0, c - 1 - (comment.parentId ? 0 : comment.replyCount)));
  }

  function loadMore() {
    setLoadError(false);
    startTransition(async () => {
      try {
        const page = await loadCommentsAction(postId, null, cursor);
        const seen = new Set(threads.map((th) => th.comment.id));
        setThreads((list) => [...list, ...toThreads(page.comments).filter((th) => !seen.has(th.comment.id))]);
        setCursor(page.nextCursor);
      } catch {
        setLoadError(true);
      }
    });
  }

  function loadReplies(thread: Thread) {
    const last = thread.replies.at(-1);
    startTransition(async () => {
      try {
        // Replies are ordered oldest first; ask for the ones after the last shown.
        const page = await loadCommentsAction(postId, thread.comment.id, thread.repliesCursor ?? (last ? encodeAfter(last) : null));
        setThreads((list) =>
          list.map((th) => {
            if (th.comment.id !== thread.comment.id) return th;
            const seen = new Set(th.replies.map((r) => r.id));
            return { ...th, replies: [...th.replies, ...page.comments.filter((c) => !seen.has(c.id))], repliesCursor: page.nextCursor };
          }),
        );
      } catch {
        setLoadError(true);
      }
    });
  }

  return (
    <section id="comments" aria-labelledby="comments-heading" className="scroll-mt-24 rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6">
      <h2 id="comments-heading" className="font-heading text-lg font-bold text-navy">
        {t("heading", { count })}
      </h2>

      <div className="mt-4">
        {viewer ? (
          viewer.restrictedUntil ? (
            <p className="rounded-xl bg-canvas px-4 py-3 text-sm text-slate">{t("restricted")}</p>
          ) : (
            <CommentForm postId={postId} viewer={viewer} onAdded={added} />
          )
        ) : (
          <p className="rounded-xl bg-canvas px-4 py-3 text-sm text-slate">
            {t.rich("signIn", {
              link: (chunks) => (
                <Link href={loginHref(postPath(postId))} className="font-semibold text-blue underline underline-offset-2">
                  {chunks}
                </Link>
              ),
            })}
          </p>
        )}
      </div>

      {threads.length === 0 ? (
        <p className="mt-6 text-slate">{t("empty")}</p>
      ) : (
        <ol className="mt-6 space-y-5">
          {threads.map((thread) => (
            <li key={thread.comment.id}>
              <CommentItem
                comment={thread.comment}
                viewer={viewer}
                onChanged={changed}
                onRemoved={removed}
                onReply={viewer && !viewer.restrictedUntil ? () => setReplyTo(thread.comment.id) : undefined}
              />
              {(thread.replies.length > 0 || replyTo === thread.comment.id) && (
                <ol className="mt-3 ml-6 space-y-3 border-l-2 border-line pl-4 sm:ml-12">
                  {thread.replies.map((reply) => (
                    <li key={reply.id}>
                      <CommentItem
                        comment={reply}
                        viewer={viewer}
                        onChanged={changed}
                        onRemoved={removed}
                        onReply={viewer && !viewer.restrictedUntil ? () => setReplyTo(thread.comment.id) : undefined}
                        small
                      />
                    </li>
                  ))}
                  {thread.comment.replyCount > thread.replies.length && (
                    <li>
                      <button
                        type="button"
                        onClick={() => loadReplies(thread)}
                        disabled={pending}
                        className="font-heading text-sm font-semibold text-blue hover:underline disabled:opacity-60"
                      >
                        {t("moreReplies", { count: thread.comment.replyCount - thread.replies.length })}
                      </button>
                    </li>
                  )}
                  {replyTo === thread.comment.id && viewer && (
                    <li>
                      <CommentForm
                        postId={postId}
                        parent={thread.comment}
                        viewer={viewer}
                        onAdded={added}
                        onCancel={() => setReplyTo(null)}
                        autoFocus
                      />
                    </li>
                  )}
                </ol>
              )}
            </li>
          ))}
        </ol>
      )}

      {loadError && (
        <p role="alert" className="mt-4 text-sm text-destructive">
          {t("loadError")}
        </p>
      )}
      {cursor && (
        <div className="mt-6 text-center">
          <Button variant="outline" onClick={loadMore} disabled={pending}>
            {pending ? t("loading") : t("loadMore")}
          </Button>
        </div>
      )}
    </section>
  );
}

/** Cursor after a given comment, in the same format the server uses. */
function encodeAfter(comment: CommentView) {
  return btoa(`${comment.createdAt}|${comment.id}`).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function CommentForm({
  postId,
  parent,
  viewer,
  onAdded,
  onCancel,
  autoFocus,
}: {
  postId: string;
  parent?: CommentView;
  viewer: NonNullable<Viewer>;
  onAdded: (comment: CommentView) => void;
  onCancel?: () => void;
  autoFocus?: boolean;
}) {
  const t = useTranslations("Social.comments");
  const tErrors = useTranslations("Social.errors");
  const id = useId();
  const [value, setValue] = useState("");
  const [error, setError] = useState<SocialErrorKey | null>(null);
  const [pending, startTransition] = useTransition();

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!value.trim()) return setError("commentEmpty");
    startTransition(async () => {
      const result = await addCommentAction({ postId, parentId: parent?.id ?? null, content: value });
      if (result.ok) {
        setValue("");
        setError(null);
        onAdded(result.comment);
      } else setError(result.error);
    });
  }

  const label = parent ? t("replyLabel", { name: parent.author.name }) : t("addLabel");
  return (
    <form onSubmit={submit} noValidate className="flex gap-3">
      <UserAvatar url={viewer.avatarUrl} name={viewer.name} size={parent ? 32 : 40} className="mt-1" />
      <div className="min-w-0 flex-1">
        <label htmlFor={id} className="sr-only">
          {label}
        </label>
        <textarea
          id={id}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            if (error) setError(null);
          }}
          rows={2}
          maxLength={socialLimits.commentMax}
          placeholder={label}
          autoFocus={autoFocus}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="w-full resize-y rounded-xl border border-input bg-white px-4 py-2.5 text-[0.95rem] leading-6 outline-none placeholder:text-slate/70 focus-visible:border-blue focus-visible:ring-3 focus-visible:ring-blue/20 aria-invalid:border-destructive"
        />
        {error && (
          <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm font-medium text-destructive">
            {tErrors(error)}
          </p>
        )}
        <div className="mt-2 flex items-center justify-between gap-3">
          <span className="text-xs text-slate tabular-nums">{t("remaining", { count: socialLimits.commentMax - value.length })}</span>
          <div className="flex gap-2">
            {onCancel && (
              <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
                {t("cancel")}
              </Button>
            )}
            <Button type="submit" size="sm" disabled={pending}>
              {pending && <Loader2 aria-hidden="true" className="animate-spin" />}
              {parent ? t("reply") : t("submit")}
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}

function CommentItem({
  comment,
  viewer,
  onChanged,
  onRemoved,
  onReply,
  small,
}: {
  comment: CommentView;
  viewer: Viewer;
  onChanged: (comment: CommentView) => void;
  onRemoved: (comment: CommentView) => void;
  onReply?: () => void;
  small?: boolean;
}) {
  const t = useTranslations("Social.comments");
  const tErrors = useTranslations("Social.errors");
  const id = useId();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(comment.content);
  const [error, setError] = useState<SocialErrorKey | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const name = comment.author.name || t("formerMember");
  const profile = comment.author.username ? memberProfilePath(comment.author.username) : null;

  function save(event: React.FormEvent) {
    event.preventDefault();
    startTransition(async () => {
      const result = await editCommentAction({ commentId: comment.id, content: draft });
      if (result.ok) {
        onChanged({ ...comment, content: result.content, editedAt: result.editedAt });
        setEditing(false);
        setError(null);
      } else setError(result.error);
    });
  }

  function remove() {
    startTransition(async () => {
      const result = await deleteCommentAction(comment.id);
      setConfirmDelete(false);
      if (result.ok) onRemoved(comment);
      else setError(result.error);
    });
  }

  return (
    <div id={`comment-${comment.id}`} className="flex scroll-mt-24 gap-3">
      <UserAvatar url={comment.author.avatarUrl} name={name} size={small ? 32 : 40} className="mt-0.5" />
      <div className="min-w-0 flex-1">
        <div className={cn("rounded-2xl bg-canvas px-4 py-3", comment.status !== "published" && "border border-destructive/25 bg-destructive/5")}>
          <div className="flex items-start gap-2">
            <p className="min-w-0 flex-1 text-sm leading-6">
              {profile ? (
                <Link href={profile} className="font-heading font-bold text-navy hover:underline">
                  {name}
                </Link>
              ) : (
                <span className="font-heading font-bold text-navy">{name}</span>
              )}
              <span className="text-slate">
                {" · "}
                <RelativeTime value={comment.createdAt} />
                {comment.editedAt && ` · ${t("edited")}`}
              </span>
            </p>
            {viewer && (
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label={t("moreActions")}
                  className="-mt-1 -mr-2 flex size-8 shrink-0 items-center justify-center rounded-full text-slate hover:bg-white hover:text-navy focus-visible:ring-3 focus-visible:ring-blue/40 focus-visible:outline-none"
                >
                  <MoreHorizontal aria-hidden="true" className="size-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52 rounded-2xl border border-line p-1.5 shadow-lift ring-0">
                  {comment.isOwn ? (
                    <>
                      {comment.status === "published" && (
                        <DropdownMenuItem className="gap-3 rounded-xl px-3 py-2.5 font-heading text-sm font-semibold text-navy" onClick={() => setEditing(true)}>
                          <Pencil aria-hidden="true" className="size-4 text-slate" />
                          {t("edit")}
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem
                        variant="destructive"
                        className="gap-3 rounded-xl px-3 py-2.5 font-heading text-sm font-semibold"
                        onClick={() => setConfirmDelete(true)}
                      >
                        <Trash2 aria-hidden="true" className="size-4" />
                        {t("delete")}
                      </DropdownMenuItem>
                    </>
                  ) : (
                    <DropdownMenuItem className="gap-3 rounded-xl px-3 py-2.5 font-heading text-sm font-semibold text-navy" onClick={() => setReportOpen(true)}>
                      <Flag aria-hidden="true" className="size-4 text-slate" />
                      {t("report")}
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
          {comment.status !== "published" && (
            <p className="mt-1 text-sm font-semibold text-destructive">
              {t.rich("moderated", {
                link: (chunks) => (
                  <Link href={accountRoutes.settingsSafety} className="underline underline-offset-2">
                    {chunks}
                  </Link>
                ),
              })}
            </p>
          )}
          {editing ? (
            <form onSubmit={save} className="mt-2">
              <label htmlFor={`${id}-edit`} className="sr-only">
                {t("editLabel")}
              </label>
              <textarea
                id={`${id}-edit`}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={3}
                maxLength={socialLimits.commentMax}
                autoFocus
                className="w-full rounded-xl border border-input bg-white px-3 py-2 text-[0.95rem] leading-6 outline-none focus-visible:border-blue focus-visible:ring-3 focus-visible:ring-blue/20"
              />
              <div className="mt-2 flex justify-end gap-2">
                <Button type="button" variant="ghost" size="sm" onClick={() => { setEditing(false); setDraft(comment.content); }}>
                  {t("cancel")}
                </Button>
                <Button type="submit" size="sm" disabled={pending}>
                  {t("save")}
                </Button>
              </div>
            </form>
          ) : (
            <RichText text={comment.content} className="mt-1 text-[0.95rem] leading-6 text-ink" />
          )}
        </div>
        {error && (
          <p role="alert" className="mt-1.5 text-sm font-medium text-destructive">
            {tErrors(error)}
          </p>
        )}
        {onReply && comment.status === "published" && !editing && (
          <button
            type="button"
            onClick={onReply}
            className="mt-1 ml-2 inline-flex items-center gap-1.5 rounded-full px-2 py-1 font-heading text-xs font-semibold text-slate hover:bg-canvas hover:text-navy"
          >
            <Reply aria-hidden="true" className="size-3.5" />
            {t("reply")}
          </button>
        )}
      </div>
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={t("deleteTitle")}
        description={t("deleteText")}
        confirmLabel={t("delete")}
        onConfirm={remove}
        pending={pending}
      />
      <ReportDialog target={{ type: "comment", id: comment.id }} open={reportOpen} onOpenChange={setReportOpen} />
    </div>
  );
}
