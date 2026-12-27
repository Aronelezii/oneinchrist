"use client";

import { useTranslations } from "next-intl";
import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/cn";
import { demoNow } from "../data";
import { useCommunityActions, useOverlay } from "../hooks/use-community";
import { prayerCategories, testimonyCategories, type PrayerCategory, type TestimonyCategory } from "../types/community";
import { bodyLimit, draftFields, draftToPost, emptyDraft, hasTitle, validateDraft, type Draft, type DraftField } from "../utils/draft";
import { ImagePicker, KindPicker, PrayerPrivacy } from "./composer-fields";
import { PostCard } from "./post-card";

/**
 * Closing with Escape or the cross keeps what was written; Cancel throws it away.
 * A click beside the dialog does nothing, so a slip can't hide a long testimony.
 */
export function PostComposer() {
  const t = useTranslations("CommunityApp");
  const common = useTranslations("Common");
  const overlay = useOverlay();
  const { publish, close, returnFocus } = useCommunityActions();
  const [draft, setDraft] = useState(emptyDraft);
  const [opened, setOpened] = useState(overlay);
  const [tried, setTried] = useState(false);
  const [preview, setPreview] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  // Opening from "Ask for prayer" and the like picks the kind of post. The plain
  // button goes back to what was being written.
  if (overlay !== opened) {
    setOpened(overlay);
    const started = Boolean(draft.title || draft.body || draft.image);
    if (overlay?.type === "composer" && !(started && overlay.kind === "general")) setDraft({ ...draft, kind: overlay.kind });
  }

  const errors = tried ? validateDraft(draft) : {};
  const errorFor = (field: DraftField) => {
    const key = errors[field];
    return key && t(`composer.errors.${key}`);
  };
  const change = (part: Partial<Draft>) => setDraft((current) => ({ ...current, ...part }));
  const limit = bodyLimit[draft.kind];
  const used = draft.body.trim().length;

  function clear() {
    setDraft(emptyDraft);
    setTried(false);
    setPreview(false);
  }

  /** Marks what is missing and moves to it. True when the draft is ready. */
  function check() {
    const found = validateDraft(draft);
    const first = draftFields.find((field) => found[field]);
    setTried(true);
    if (first) form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    return !first;
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!preview && !check()) return;
    publish(draft);
    clear();
  }

  function cancel() {
    if (draft.image) URL.revokeObjectURL(draft.image.url);
    clear();
    close();
  }

  return (
    <Dialog open={overlay?.type === "composer"} onOpenChange={(open) => !open && close()} disablePointerDismissal>
      <DialogContent
        closeLabel={common("close")}
        finalFocus={returnFocus}
        className="max-w-2xl max-sm:top-0 max-sm:left-0 max-sm:h-dvh max-sm:max-h-none max-sm:w-full max-sm:translate-none max-sm:rounded-none max-sm:p-5"
      >
        <DialogTitle>{t("composer.title")}</DialogTitle>
        <DialogDescription className="text-body-sm">{t("composer.description")}</DialogDescription>
        <form ref={form} onSubmit={submit} noValidate className="mt-5 flex flex-1 flex-col">
          {preview ? (
            // The preview is a picture of the post; its links and buttons are switched off.
            <div inert>
              <PostCard post={draftToPost(draft, "preview", demoNow.toISOString())} mode="preview" />
            </div>
          ) : (
            <div className="grid gap-5">
              <KindPicker draft={draft} onChange={change} />
              {hasTitle(draft.kind) && (
                <Field label={t("composer.titleLabel")} error={errorFor("title")}>
                  <Input name="title" required value={draft.title} onChange={(event) => change({ title: event.target.value })} />
                </Field>
              )}
              <div>
                <Field label={t(`composer.bodyLabels.${draft.kind}`)} error={errorFor("body")}>
                  <Textarea
                    name="body"
                    required
                    rows={draft.kind === "testimony" ? 9 : 5}
                    value={draft.body}
                    onChange={(event) => change({ body: event.target.value })}
                    className={draft.kind === "verse" ? "font-scripture" : undefined}
                  />
                </Field>
                <p className={cn("mt-1 text-end text-caption text-ink-muted tabular-nums", used > limit && "font-medium text-danger")}>
                  {t("composer.counter", { used, limit })}
                </p>
              </div>
              {draft.kind === "verse" && (
                <Field label={t("composer.reference")} hint={t("composer.referenceHint")} error={errorFor("reference")}>
                  <Input name="reference" required value={draft.reference} onChange={(event) => change({ reference: event.target.value })} />
                </Field>
              )}
              {draft.kind === "testimony" && (
                <Field label={t("composer.category")}>
                  <Select
                    value={draft.testimonyCategory}
                    onChange={(event) => change({ testimonyCategory: event.target.value as TestimonyCategory })}
                    options={testimonyCategories.map((value) => ({ value, label: t(`testimonyCategories.${value}`) }))}
                  />
                </Field>
              )}
              {draft.kind === "prayer" ? (
                <>
                  <Field label={t("composer.category")}>
                    <Select
                      value={draft.prayerCategory}
                      onChange={(event) => change({ prayerCategory: event.target.value as PrayerCategory })}
                      options={prayerCategories.map((value) => ({ value, label: t(`prayerCategories.${value}`) }))}
                    />
                  </Field>
                  <PrayerPrivacy draft={draft} onChange={change} />
                </>
              ) : (
                draft.kind !== "verse" && <ImagePicker draft={draft} onChange={change} />
              )}
            </div>
          )}
          <div className="mt-auto">
            <DialogFooter>
              <Button variant="ghost" onClick={cancel} className="me-auto">
                {t("composer.cancel")}
              </Button>
              <Button variant="outline" onClick={() => (preview ? setPreview(false) : check() && setPreview(true))}>
                {t(preview ? "composer.edit" : "composer.preview")}
              </Button>
              <Button type="submit">{t("composer.publish")}</Button>
            </DialogFooter>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
