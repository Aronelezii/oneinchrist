"use client";

import { Check, Paperclip, SendHorizontal, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { IconButton } from "@/components/ui/icon-button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/cn";
import { useCommunicationActions } from "../hooks/use-communication";
import { useMessageText } from "../hooks/use-message-text";
import type { Attachment, TextMessage } from "../types/communication";
import { fileLimitMb, messageLimit, validateAttachment, type AttachmentError } from "../utils/validate";
import { EmojiPicker } from "./emoji-picker";
import { AttachmentView } from "./message-item";

/** What the message belongs to, with a way out. */
function ContextBar({ title, text, cancelLabel, onCancel }: { title: string; text: string; cancelLabel: string; onCancel: () => void }) {
  return (
    <div className="mb-2 flex items-center gap-3 rounded-md border-s-2 border-primary bg-surface-muted ps-3 text-caption">
      <div className="min-w-0 flex-1 py-2">
        <p className="font-medium">{title}</p>
        <p className="truncate text-ink-muted">{text}</p>
      </div>
      <IconButton label={cancelLabel} onClick={onCancel}>
        <X aria-hidden="true" />
      </IconButton>
    </div>
  );
}

type FrameProps = {
  name: string;
  initial?: string;
  submitLabel: string;
  submitIcon: ReactNode;
  /** Sending is possible without text when something is attached. */
  allowEmpty?: boolean;
  /** Changes when the field should take focus. */
  focusKey?: string;
  onSubmit: (body: string) => void;
  onCancel?: () => void;
  before?: ReactNode;
  tools?: ReactNode;
};

/** The text field shared by writing and editing. Enter sends; on touch screens it starts a new line. */
function ComposerFrame({ name, initial = "", submitLabel, submitIcon, allowEmpty, focusKey, onSubmit, onCancel, before, tools }: FrameProps) {
  const t = useTranslations("Messaging.composer");
  const [text, setText] = useState(initial);
  const field = useRef<HTMLTextAreaElement>(null);
  const hintId = useId();
  const length = text.trim().length;
  const tooLong = length > messageLimit;
  const ready = !tooLong && (length > 0 || allowEmpty);

  useEffect(() => {
    if (focusKey) field.current?.focus();
  }, [focusKey]);

  function submit(event?: FormEvent) {
    event?.preventDefault();
    if (!ready) return;
    onSubmit(text.trim());
    setText("");
    field.current?.focus();
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape" && onCancel) onCancel();
    // While composing, Enter chooses a word in languages such as Japanese.
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    event.preventDefault();
    submit();
  }

  function insert(emoji: string) {
    const { selectionStart = text.length, selectionEnd = text.length } = field.current ?? {};
    setText(text.slice(0, selectionStart) + emoji + text.slice(selectionEnd));
    const caret = selectionStart + emoji.length;
    requestAnimationFrame(() => field.current?.setSelectionRange(caret, caret));
  }

  return (
    <form onSubmit={submit} className="mx-auto w-full max-w-3xl px-3 py-3 sm:px-6">
      {before}
      <div className="flex items-end gap-1">
        {tools}
        <EmojiPicker onPick={insert} />
        <Textarea
          ref={field}
          aria-label={t("label", { name })}
          aria-describedby={hintId}
          aria-invalid={tooLong || undefined}
          placeholder={t("placeholder")}
          value={text}
          rows={Math.min(5, text.split("\n").length + Math.floor(text.length / 60))}
          onChange={(event) => setText(event.currentTarget.value)}
          onKeyDown={onKeyDown}
          className="field-sizing-content max-h-40 min-h-11 flex-1 resize-none"
        />
        <IconButton type="submit" variant="primary" label={submitLabel} disabled={!ready} className="ms-1">
          {submitIcon}
        </IconButton>
      </div>
      <p id={hintId} className={cn("mt-1.5 px-1 text-caption", tooLong ? "font-medium text-danger" : "text-ink-muted")}>
        {tooLong ? (
          <span role="alert">{t("tooLong", { limit: messageLimit })}</span>
        ) : length > messageLimit * 0.8 ? (
          t("counter", { used: length, limit: messageLimit })
        ) : (
          <span className="max-sm:sr-only pointer-coarse:sr-only">{t("hint")}</span>
        )}
      </p>
    </form>
  );
}

type ComposerProps = { conversationId: string; name: string; replyTo?: TextMessage; onDone: () => void };

export function MessageComposer({ conversationId, name, replyTo, onDone }: ComposerProps) {
  const t = useTranslations("Messaging.composer");
  const { send } = useCommunicationActions();
  const { name: nameOf, shortText } = useMessageText();
  const input = useRef<HTMLInputElement>(null);
  const [attachment, setAttachment] = useState<Attachment>();
  const [error, setError] = useState<AttachmentError>();

  function pick(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const problem = validateAttachment(file);
    setError(problem);
    if (problem) return;
    release();
    setAttachment(
      file.type.startsWith("image/")
        ? { kind: "photo", url: URL.createObjectURL(file), name: file.name }
        : { kind: "file", name: file.name, bytes: file.size },
    );
  }

  /** Frees a photo that was chosen but not sent. */
  function release() {
    if (attachment && "url" in attachment) URL.revokeObjectURL(attachment.url);
  }

  return (
    <ComposerFrame
      name={name}
      submitLabel={t("send")}
      submitIcon={<SendHorizontal aria-hidden="true" className="rtl:rotate-180" />}
      allowEmpty={Boolean(attachment)}
      focusKey={replyTo?.id}
      onCancel={replyTo && onDone}
      onSubmit={(body) => {
        send(conversationId, { body, attachment, replyTo: replyTo?.id });
        setAttachment(undefined);
        setError(undefined);
        onDone();
      }}
      tools={
        <>
          <input ref={input} type="file" onChange={pick} className="hidden" tabIndex={-1} aria-hidden="true" />
          <IconButton label={t("attach")} onClick={() => input.current?.click()}>
            <Paperclip aria-hidden="true" />
          </IconButton>
        </>
      }
      before={
        <>
          {replyTo && (
            <ContextBar title={t("replyingTo", { name: nameOf(replyTo.author) })} text={shortText(replyTo)} cancelLabel={t("cancelReply")} onCancel={onDone} />
          )}
          {attachment && (
            <div className="mb-2 flex items-start gap-2 rounded-md bg-surface-muted p-3">
              <div className="min-w-0 flex-1">
                <div className="max-w-56">
                  <AttachmentView attachment={attachment} />
                </div>
                <p className="mt-2 text-caption text-ink-muted">{t("attachmentNote")}</p>
              </div>
              <IconButton
                label={t("removeAttachment")}
                onClick={() => {
                  release();
                  setAttachment(undefined);
                }}
              >
                <X aria-hidden="true" />
              </IconButton>
            </div>
          )}
          {error && (
            <p role="alert" className="mb-2 text-caption font-medium text-danger">
              {t(`errors.${error}`, { limit: fileLimitMb })}
            </p>
          )}
        </>
      }
    />
  );
}

export function MessageEditor({ conversationId, name, message, onDone }: { conversationId: string; name: string; message: TextMessage; onDone: () => void }) {
  const t = useTranslations("Messaging.composer");
  const { edit } = useCommunicationActions();
  return (
    <ComposerFrame
      name={name}
      initial={message.body}
      submitLabel={t("save")}
      submitIcon={<Check aria-hidden="true" />}
      focusKey={message.id}
      onCancel={onDone}
      onSubmit={(body) => {
        edit(conversationId, message.id, body);
        onDone();
      }}
      before={<ContextBar title={t("editing")} text={message.body} cancelLabel={t("cancelEdit")} onCancel={onDone} />}
    />
  );
}
