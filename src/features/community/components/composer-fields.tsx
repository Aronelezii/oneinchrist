"use client";

import { ImagePlus, Trash2 } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useRef, useState, type ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { postKinds } from "../types/community";
import { imageLimitMb, validateImage, type Draft, type ImageError } from "../utils/draft";

type PartProps = { draft: Draft; onChange: (change: Partial<Draft>) => void };

export function KindPicker({ draft, onChange }: PartProps) {
  const t = useTranslations("CommunityApp");
  return (
    <fieldset>
      <legend className="mb-2 text-body-sm font-medium">{t("composer.kindLabel")}</legend>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {postKinds.map((kind) => (
          <label
            key={kind}
            className="flex min-h-11 cursor-pointer items-center justify-center rounded-md border border-line-strong px-2 text-center text-body-sm font-medium transition-colors hover:border-primary has-checked:border-primary has-checked:bg-sage-soft has-checked:text-forest has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus"
          >
            <input type="radio" name="kind" value={kind} checked={draft.kind === kind} onChange={() => onChange({ kind })} className="sr-only" />
            {t(`kinds.${kind}`)}
          </label>
        ))}
      </div>
      <p className="mt-2 text-caption text-ink-muted">{t(`composer.hints.${draft.kind}`)}</p>
    </fieldset>
  );
}

export function PrayerPrivacy({ draft, onChange }: PartProps) {
  const t = useTranslations("CommunityApp.composer");
  return (
    <div className="grid gap-4">
      <fieldset>
        <legend className="mb-2 text-body-sm font-medium">{t("visibility")}</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {(["public", "community"] as const).map((option) => (
            <label
              key={option}
              className="flex cursor-pointer gap-3 rounded-md border border-line-strong p-3 hover:border-primary has-checked:border-primary has-checked:bg-sage-soft"
            >
              <input
                type="radio"
                name="visibility"
                checked={draft.visibility === option}
                onChange={() => onChange({ visibility: option })}
                className="mt-1 size-4 shrink-0 accent-primary"
              />
              <span>
                <span className="block text-body-sm font-medium">{t(`visibilityOptions.${option}.title`)}</span>
                <span className="block text-caption text-ink-muted">{t(`visibilityOptions.${option}.body`)}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="flex cursor-pointer gap-3 py-1">
        <input
          type="checkbox"
          checked={draft.anonymous}
          onChange={(event) => onChange({ anonymous: event.target.checked })}
          className="mt-1 size-4 shrink-0 accent-primary"
        />
        <span>
          <span className="block text-body-sm font-medium">{t("anonymous")}</span>
          <span className="block text-caption text-ink-muted">{t("anonymousHint")}</span>
        </span>
      </label>
    </div>
  );
}

/** Shows a photo from the visitor's device. The file is never sent anywhere. */
export function ImagePicker({ draft, onChange }: PartProps) {
  const t = useTranslations("CommunityApp.composer");
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<ImageError>();
  const { image } = draft;

  function pick(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const problem = validateImage(file);
    setError(problem);
    if (!problem) onChange({ image: { url: URL.createObjectURL(file), name: file.name, alt: "" } });
  }

  function remove() {
    if (image) URL.revokeObjectURL(image.url);
    onChange({ image: undefined });
  }

  return (
    <div className="grid gap-3">
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={pick} className="hidden" tabIndex={-1} aria-hidden="true" />
      {image ? (
        <div className="grid gap-3 rounded-md border p-3 sm:grid-cols-[8rem_1fr]">
          <div className="relative aspect-4/3 overflow-hidden rounded-sm bg-surface-muted">
            <Image src={image.url} alt="" fill unoptimized className="object-cover" />
          </div>
          <div className="grid min-w-0 gap-2">
            <p className="truncate text-caption text-ink-muted">{image.name}</p>
            <Field label={t("image.alt")} hint={t("image.altHint")}>
              <Input value={image.alt} maxLength={150} onChange={(event) => onChange({ image: { ...image, alt: event.target.value } })} />
            </Field>
            <Button variant="ghost" className="-ms-3 justify-self-start" onClick={remove}>
              <Trash2 aria-hidden="true" />
              {t("image.remove")}
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Button variant="outline" onClick={() => input.current?.click()}>
            <ImagePlus aria-hidden="true" />
            {t("image.add")}
          </Button>
          <p className="min-w-40 flex-1 text-caption text-ink-muted">{t("image.note", { limit: imageLimitMb })}</p>
        </div>
      )}
      {error && (
        <p role="alert" className="text-caption font-medium text-danger">
          {t(`errors.${error}`)}
        </p>
      )}
    </div>
  );
}
