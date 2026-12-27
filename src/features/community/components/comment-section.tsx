"use client";

import { useTranslations } from "next-intl";
import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { Link } from "@/i18n/navigation";
import { getMember } from "../data";
import { useCommunityActions } from "../hooks/use-community";
import type { Comment, Post } from "../types/community";
import { commentLimit } from "../utils/draft";
import { isPrayer, memberHref } from "../utils/posts";
import { MemberPicture } from "./member-picture";
import { PostTime } from "./post-time";

type CommentFormProps = {
  label: string;
  hint?: string;
  submitLabel: string;
  onSubmit: (body: string) => void;
  onCancel?: () => void;
};

function CommentForm({ label, hint, submitLabel, onSubmit, onCancel }: CommentFormProps) {
  const t = useTranslations("CommunityApp.comments");
  const [body, setBody] = useState("");
  const [tried, setTried] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null);
  const text = body.trim();
  const problem = !text ? t("required") : text.length > commentLimit ? t("tooLong", { limit: commentLimit }) : undefined;

  function submit(event: FormEvent) {
    event.preventDefault();
    if (problem) {
      setTried(true);
      input.current?.focus();
      return;
    }
    onSubmit(text);
    setBody("");
    setTried(false);
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-3">
      <Field label={label} hint={hint} error={tried ? problem : undefined}>
        <Textarea ref={input} rows={2} value={body} autoFocus={Boolean(onCancel)} onChange={(event) => setBody(event.target.value)} />
      </Field>
      <div className="flex gap-2">
        <Button type="submit">{submitLabel}</Button>
        {onCancel && (
          <Button variant="ghost" onClick={onCancel}>
            {t("cancel")}
          </Button>
        )}
      </div>
    </form>
  );
}

function CommentItem({ comment, onReply }: { comment: Comment; onReply?: () => void }) {
  const t = useTranslations("CommunityApp.comments");
  const author = getMember(comment.author);
  if (!author) return null;
  return (
    <div className="flex gap-3">
      <MemberPicture member={author} size="sm" className="mt-0.5" />
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-baseline gap-x-2 text-caption text-ink-muted">
          <Link href={memberHref(author.id)} className="text-body-sm font-semibold text-ink underline-offset-4 hover:underline">
            {author.name}
          </Link>
          <PostTime at={comment.publishedAt} />
        </p>
        <p className="text-body-sm whitespace-pre-line">{comment.body}</p>
        {onReply && (
          <button
            type="button"
            aria-label={t("replyLabel", { name: author.name })}
            onClick={onReply}
            className="-ms-2 min-h-11 cursor-pointer rounded-md px-2 text-caption font-semibold text-primary underline-offset-4 hover:underline"
          >
            {t("reply")}
          </button>
        )}
      </div>
    </div>
  );
}

export function CommentSection({ post, headingLevel: Heading = "h3" }: { post: Post; headingLevel?: "h2" | "h3" }) {
  const t = useTranslations("CommunityApp.comments");
  const { comment: addComment } = useCommunityActions();
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const prayer = isPrayer(post);
  const anonymousAndMine = post.author === null && post.local;

  return (
    <div className="grid gap-5">
      <Heading className="text-heading-4">{t(prayer ? "encouragements" : "title")}</Heading>
      {post.comments.length === 0 && <p className="text-body-sm text-ink-muted">{t(prayer ? "emptyPrayer" : "empty")}</p>}
      <ul aria-live="polite" className="grid gap-4 empty:hidden">
        {post.comments.map((item) => (
          <li key={item.id}>
            <CommentItem comment={item} onReply={() => setReplyingTo(item.id)} />
            <div className="ms-11 grid gap-4">
              {item.replies.map((reply) => (
                <CommentItem key={reply.id} comment={reply} />
              ))}
              {replyingTo === item.id && (
                <CommentForm
                  label={t("replyLabel", { name: getMember(item.author)?.name ?? "" })}
                  submitLabel={t("submitReply")}
                  onCancel={() => setReplyingTo(null)}
                  onSubmit={(body) => {
                    addComment(post.id, body, item.id);
                    setReplyingTo(null);
                  }}
                />
              )}
            </div>
          </li>
        ))}
      </ul>
      <CommentForm
        label={t(prayer ? "encouragementLabel" : "label")}
        hint={anonymousAndMine ? t("showsName") : undefined}
        submitLabel={t("submit")}
        onSubmit={(body) => addComment(post.id, body)}
      />
    </div>
  );
}
