"use client";

import { BookOpen, Eye, ImagePlus, Loader2, Pencil, Sparkles, Type, X } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { UserAvatar } from "@/components/account/user-avatar";
import { FormAlert } from "@/components/forms/form-alert";
import { Button } from "@/components/ui/button";
import { Link, useRouter } from "@/i18n/navigation";
import { createPostAction, updatePostAction } from "@/lib/social/actions";
import { postCategories, postKinds, postVisibilities, socialLimits } from "@/lib/social/constants";
import type { PostView, Viewer } from "@/lib/social/types";
import type { SocialErrorKey } from "@/lib/social/validation";
import type { PostCategory, PostVisibility } from "@/lib/supabase/database.types";
import { postPath, socialRoutes } from "@/lib/site";
import { cn } from "@/lib/utils";
import { RichText } from "./rich-text";

type Kind = (typeof postKinds)[number];
type NewImage = { key: string; file: Blob; previewUrl: string; alt: string; width: number; height: number };

const kindIcons = { text: Type, testimony: Sparkles, bible_verse: BookOpen } as const;
const defaultCategory: Record<Kind, PostCategory> = {
  text: "faith",
  testimony: "testimonies",
  bible_verse: "bible_verses",
};

const fieldClass =
  "w-full rounded-xl border border-input bg-white px-4 text-[0.95rem] text-ink outline-none transition-[border-color,box-shadow] placeholder:text-slate/70 focus-visible:border-blue focus-visible:ring-3 focus-visible:ring-blue/20 aria-invalid:border-destructive";

/**
 * Resize a photo in the browser (longest edge 1600 px) and re-encode it as
 * WebP or JPEG. This strips EXIF data such as GPS location and keeps uploads
 * small. The server still checks the size and the actual file type.
 */
async function prepareImage(file: File): Promise<{ blob: Blob; width: number; height: number }> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, socialLimits.imageMaxEdge / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("canvas");
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  const encode = (type: string) => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.86));
  let blob = await encode("image/webp");
  if (!blob || blob.type !== "image/webp") blob = await encode("image/jpeg");
  if (!blob) throw new Error("encode");
  return { blob, width, height };
}

export function Composer({
  viewer,
  post,
  initialCategory,
  initialVerse,
}: {
  viewer: NonNullable<Viewer>;
  /** When given, the composer edits this post. */
  post?: PostView;
  initialCategory?: PostCategory | null;
  /** A verse chosen in the Bible reader. */
  initialVerse?: { reference: string; text: string } | null;
}) {
  const t = useTranslations("Social.composer");
  const tSocial = useTranslations("Social");
  const router = useRouter();
  const id = useId();
  const editing = Boolean(post);

  const initialKind: Kind = post ? (post.kind === "image" ? "text" : (post.kind as Kind)) : initialVerse ? "bible_verse" : "text";
  const [kind, setKind] = useState<Kind>(initialKind);
  const [content, setContent] = useState(post?.content ?? initialVerse?.text ?? "");
  const [verse, setVerse] = useState(post?.verseReference ?? initialVerse?.reference ?? "");
  const [category, setCategory] = useState<PostCategory>(post?.category ?? initialCategory ?? defaultCategory[initialKind]);
  const [categoryTouched, setCategoryTouched] = useState(Boolean(post || initialCategory));
  const [visibility, setVisibility] = useState<PostVisibility>(post?.visibility ?? "public");
  const [images, setImages] = useState<NewImage[]>([]);
  const [existing, setExisting] = useState(post?.media.map((m) => ({ ...m, alt: m.alt ?? "", removed: false })) ?? []);
  const [preview, setPreview] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [formError, setFormError] = useState<SocialErrorKey | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, SocialErrorKey>>({});
  const [pending, startTransition] = useTransition();
  const fileInput = useRef<HTMLInputElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);
  const imagesRef = useRef(images);
  useEffect(() => {
    imagesRef.current = images;
  }, [images]);
  // Release preview object URLs when the composer goes away.
  useEffect(() => () => imagesRef.current.forEach((img) => URL.revokeObjectURL(img.previewUrl)), []);

  const keptExisting = existing.filter((m) => !m.removed);
  const imageCount = keptExisting.length + images.length;
  const remaining = socialLimits.postMax - content.length;
  const busy = pending || processing;

  function chooseKind(next: Kind) {
    setKind(next);
    if (!categoryTouched) setCategory(defaultCategory[next]);
  }

  async function addFiles(files: FileList | null) {
    if (!files?.length) return;
    setFieldErrors((e) => ({ ...e, images: undefined as unknown as SocialErrorKey }));
    const room = socialLimits.imagesPerPost - imageCount;
    if (files.length > room) setFieldErrors((e) => ({ ...e, images: "tooManyImages" }));
    setProcessing(true);
    const added: NewImage[] = [];
    for (const file of Array.from(files).slice(0, Math.max(0, room))) {
      if (!(socialLimits.imageTypes as readonly string[]).includes(file.type)) {
        setFieldErrors((e) => ({ ...e, images: "imageType" }));
        continue;
      }
      try {
        const prepared = await prepareImage(file);
        if (prepared.blob.size > socialLimits.imageMaxBytes) {
          setFieldErrors((e) => ({ ...e, images: "imageTooLarge" }));
          continue;
        }
        added.push({
          key: crypto.randomUUID(),
          file: prepared.blob,
          previewUrl: URL.createObjectURL(prepared.blob),
          alt: "",
          width: prepared.width,
          height: prepared.height,
        });
      } catch {
        setFieldErrors((e) => ({ ...e, images: "imageType" }));
      }
    }
    setImages((current) => [...current, ...added]);
    setProcessing(false);
    if (fileInput.current) fileInput.current.value = "";
  }

  function removeImage(key: string) {
    setImages((current) => {
      const target = current.find((i) => i.key === key);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return current.filter((i) => i.key !== key);
    });
  }

  function validate(): Record<string, SocialErrorKey> {
    const errors: Record<string, SocialErrorKey> = {};
    if (!content.trim() && imageCount === 0) errors.content = "emptyPost";
    if (content.length > socialLimits.postMax) errors.content = "postTooLong";
    if (kind === "bible_verse" && !verse.trim()) errors.verseReference = "verseRequired";
    return errors;
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const errors = validate();
    setFieldErrors(errors);
    setFormError(null);
    if (Object.keys(errors).length) {
      setPreview(false);
      setTimeout(() => document.getElementById(`${id}-${Object.keys(errors)[0]}`)?.focus(), 0);
      return;
    }

    const data = new FormData();
    data.set("content", content);
    data.set("kind", kind);
    data.set("category", category);
    data.set("visibility", visibility);
    data.set("verseReference", verse);

    startTransition(async () => {
      let result;
      if (post) {
        data.set("postId", post.id);
        for (const m of existing) {
          if (m.removed) data.append("removeMedia", m.path);
          else data.set(`alt:${m.path}`, m.alt);
        }
        result = await updatePostAction(data);
      } else {
        for (const image of images) {
          const ext = image.file.type === "image/webp" ? "webp" : "jpg";
          data.append("images", image.file, `photo.${ext}`);
          data.append("imageAlt", image.alt);
          data.append("imageWidth", String(image.width));
          data.append("imageHeight", String(image.height));
        }
        result = await createPostAction(data);
      }
      if (result.ok) {
        router.push(postPath(result.postId));
        router.refresh();
        return;
      }
      setFieldErrors(result.fieldErrors ?? {});
      setFormError(result.error);
      setTimeout(() => alertRef.current?.focus(), 0);
    });
  }

  const describedBy = (field: string, extra?: string) =>
    [fieldErrors[field] ? `${id}-${field}-error` : null, extra].filter(Boolean).join(" ") || undefined;

  const errorText = (field: string) =>
    fieldErrors[field] ? (
      <p id={`${id}-${field}-error`} className="mt-2 text-sm font-medium text-destructive">
        {tSocial(`errors.${fieldErrors[field]}`, { max: socialLimits.postMax })}
      </p>
    ) : null;

  return (
    <form onSubmit={submit} noValidate className="rounded-2xl border border-line bg-white shadow-soft">
      <div className="flex items-center gap-3 border-b border-line px-5 py-4 sm:px-6">
        <UserAvatar url={viewer.avatarUrl} name={viewer.name} size={40} />
        <div className="min-w-0">
          <p className="truncate font-heading font-bold text-navy">{viewer.name}</p>
          {viewer.username && <p className="truncate text-sm text-slate">@{viewer.username}</p>}
        </div>
        <div className="ml-auto flex rounded-full bg-canvas p-1" role="group" aria-label={t("modeLabel")}>
          <button
            type="button"
            aria-pressed={!preview}
            onClick={() => setPreview(false)}
            className={cn("inline-flex h-9 items-center gap-1.5 rounded-full px-3 font-heading text-sm font-semibold text-slate", !preview && "bg-white text-navy shadow-soft")}
          >
            <Pencil aria-hidden="true" className="size-3.5" />
            {t("write")}
          </button>
          <button
            type="button"
            aria-pressed={preview}
            onClick={() => setPreview(true)}
            className={cn("inline-flex h-9 items-center gap-1.5 rounded-full px-3 font-heading text-sm font-semibold text-slate", preview && "bg-white text-navy shadow-soft")}
          >
            <Eye aria-hidden="true" className="size-3.5" />
            {t("preview")}
          </button>
        </div>
      </div>

      <div className="space-y-6 p-5 sm:p-6">
        {formError && (
          <FormAlert tone="error" ref={alertRef} tabIndex={-1}>
            {tSocial(`errors.${formError}`, { max: socialLimits.postMax })}
          </FormAlert>
        )}

        <fieldset>
          <legend className="font-heading text-sm font-bold text-navy">{t("kindLabel")}</legend>
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            {postKinds.map((k) => {
              const Icon = kindIcons[k];
              return (
                <label
                  key={k}
                  className="flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border border-line px-2 py-3 text-center transition-colors has-checked:border-navy has-checked:bg-canvas has-focus-visible:ring-3 has-focus-visible:ring-blue/30 hover:bg-canvas"
                >
                  <input type="radio" name="kind" value={k} checked={kind === k} onChange={() => chooseKind(k)} className="sr-only" />
                  <Icon aria-hidden="true" className="size-5 text-blue" />
                  <span className="font-heading text-sm font-semibold text-navy">{t(`kinds.${k}`)}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {preview ? (
          <div aria-live="polite">
            <p className="font-heading text-sm font-bold text-navy">{t("previewTitle")}</p>
            <div className="mt-2.5 rounded-xl border border-line bg-canvas/60 p-5">
              <p className="inline-flex rounded-full bg-white px-3 py-1 font-heading text-xs font-semibold text-blue">
                {tSocial(`categories.${category}`)}
              </p>
              {kind === "bible_verse" ? (
                <figure className="mt-3">
                  {content && <RichText text={content} className="font-serif text-[1.15rem] leading-8 italic" />}
                  <figcaption className="mt-2 font-heading text-sm font-bold text-[#7a5f22]">— {verse || t("versePlaceholder")}</figcaption>
                </figure>
              ) : content ? (
                <RichText text={content} className="mt-3 leading-7" />
              ) : (
                <p className="mt-3 text-slate">{t("previewEmpty")}</p>
              )}
              {imageCount > 0 && <p className="mt-3 text-sm text-slate">{t("previewImages", { count: imageCount })}</p>}
              <p className="mt-3 text-sm text-slate">{t("previewVisibility", { visibility: tSocial(`visibility.${visibility}`) })}</p>
            </div>
          </div>
        ) : (
          <>
            {kind === "bible_verse" && (
              <div>
                <label htmlFor={`${id}-verseReference`} className="font-heading text-sm font-bold text-navy">
                  {t("verseLabel")}
                </label>
                <input
                  id={`${id}-verseReference`}
                  value={verse}
                  onChange={(e) => setVerse(e.target.value)}
                  maxLength={socialLimits.verseReferenceMax}
                  placeholder={t("versePlaceholder")}
                  aria-invalid={fieldErrors.verseReference ? true : undefined}
                  aria-describedby={describedBy("verseReference", `${id}-verse-hint`)}
                  className={cn(fieldClass, "mt-2 h-12")}
                />
                <p id={`${id}-verse-hint`} className="mt-2 text-sm text-slate">
                  {t("verseHint")}
                </p>
                {errorText("verseReference")}
              </div>
            )}

            <div>
              <label htmlFor={`${id}-content`} className="font-heading text-sm font-bold text-navy">
                {t(`contentLabel.${kind}`)}
              </label>
              <textarea
                id={`${id}-content`}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={kind === "testimony" ? 9 : 6}
                placeholder={t(`contentPlaceholder.${kind}`)}
                aria-invalid={fieldErrors.content ? true : undefined}
                aria-describedby={describedBy("content", `${id}-count ${id}-content-hint`)}
                className={cn(fieldClass, "mt-2 resize-y py-3 leading-7")}
              />
              <div className="mt-2 flex items-start justify-between gap-4">
                <p id={`${id}-content-hint`} className="text-sm text-slate">
                  {t("contentHint")}
                </p>
                <p
                  id={`${id}-count`}
                  className={cn("shrink-0 text-sm tabular-nums", remaining < 0 ? "font-semibold text-destructive" : "text-slate")}
                  aria-live={remaining < 100 ? "polite" : "off"}
                >
                  {t("remaining", { count: remaining })}
                </p>
              </div>
              {errorText("content")}
            </div>

            <div>
              <p className="font-heading text-sm font-bold text-navy" id={`${id}-images-label`}>
                {t("imagesLabel")} <span className="font-normal text-slate">{t("optional")}</span>
              </p>
              <p className="mt-1 text-sm text-slate" id={`${id}-images-hint`}>
                {t("imagesHint", { max: socialLimits.imagesPerPost })}
              </p>
              {(keptExisting.length > 0 || images.length > 0) && (
                <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                  {existing.map((m, i) =>
                    m.removed ? null : (
                      <li key={m.path} className="overflow-hidden rounded-xl border border-line">
                        <div className="relative aspect-[4/3] bg-canvas">
                          <Image src={m.url} alt="" fill unoptimized className="object-cover" sizes="320px" />
                          <button
                            type="button"
                            onClick={() => setExisting((list) => list.map((x, j) => (j === i ? { ...x, removed: true } : x)))}
                            className="absolute top-2 right-2 flex size-9 items-center justify-center rounded-full bg-navy-deep/75 text-white hover:bg-navy-deep"
                          >
                            <X aria-hidden="true" className="size-4" />
                            <span className="sr-only">{t("removeImage", { index: i + 1 })}</span>
                          </button>
                        </div>
                        <AltInput
                          id={`${id}-alt-existing-${i}`}
                          value={m.alt}
                          onChange={(alt) => setExisting((list) => list.map((x, j) => (j === i ? { ...x, alt } : x)))}
                          index={i + 1}
                        />
                      </li>
                    ),
                  )}
                  {images.map((image, i) => (
                    <li key={image.key} className="overflow-hidden rounded-xl border border-line">
                      <div className="relative aspect-[4/3] bg-canvas">
                        <Image src={image.previewUrl} alt="" fill unoptimized className="object-cover" sizes="320px" />
                        <button
                          type="button"
                          onClick={() => removeImage(image.key)}
                          className="absolute top-2 right-2 flex size-9 items-center justify-center rounded-full bg-navy-deep/75 text-white hover:bg-navy-deep"
                        >
                          <X aria-hidden="true" className="size-4" />
                          <span className="sr-only">{t("removeImage", { index: keptExisting.length + i + 1 })}</span>
                        </button>
                      </div>
                      <AltInput
                        id={`${id}-alt-${image.key}`}
                        value={image.alt}
                        onChange={(alt) => setImages((list) => list.map((x) => (x.key === image.key ? { ...x, alt } : x)))}
                        index={keptExisting.length + i + 1}
                      />
                    </li>
                  ))}
                </ul>
              )}
              {!editing && imageCount < socialLimits.imagesPerPost && (
                <>
                  <input
                    ref={fileInput}
                    id={`${id}-images`}
                    type="file"
                    accept={socialLimits.imageTypes.join(",")}
                    multiple
                    className="sr-only"
                    aria-describedby={describedBy("images", `${id}-images-hint`)}
                    onChange={(e) => addFiles(e.target.files)}
                  />
                  <label
                    htmlFor={`${id}-images`}
                    className="mt-3 inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-line bg-white px-5 font-heading text-sm font-semibold text-navy transition-colors hover:bg-canvas has-focus-visible:ring-3"
                  >
                    {processing ? <Loader2 aria-hidden="true" className="size-4 animate-spin" /> : <ImagePlus aria-hidden="true" className="size-4" />}
                    {processing ? t("processing") : t("addImages")}
                  </label>
                </>
              )}
              {editing && <p className="mt-2 text-sm text-slate">{t("editImagesHint")}</p>}
              {errorText("images")}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor={`${id}-category`} className="font-heading text-sm font-bold text-navy">
                  {t("categoryLabel")}
                </label>
                <select
                  id={`${id}-category`}
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value as PostCategory);
                    setCategoryTouched(true);
                  }}
                  className={cn(fieldClass, "mt-2 h-12 pr-10")}
                >
                  {postCategories.map((c) => (
                    <option key={c} value={c}>
                      {tSocial(`categories.${c}`)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor={`${id}-visibility`} className="font-heading text-sm font-bold text-navy">
                  {t("visibilityLabel")}
                </label>
                <select
                  id={`${id}-visibility`}
                  value={visibility}
                  onChange={(e) => setVisibility(e.target.value as PostVisibility)}
                  aria-describedby={`${id}-visibility-hint`}
                  className={cn(fieldClass, "mt-2 h-12 pr-10")}
                >
                  {postVisibilities.map((v) => (
                    <option key={v} value={v}>
                      {tSocial(`visibility.${v}`)}
                    </option>
                  ))}
                </select>
                <p id={`${id}-visibility-hint`} className="mt-2 text-sm text-slate">
                  {tSocial(`visibility.${visibility}Hint`)}
                </p>
              </div>
            </div>
          </>
        )}
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="text-sm text-slate">
          {t.rich("guidelines", {
            link: (chunks) => (
              <Link href={socialRoutes.guidelines} className="font-medium text-blue underline underline-offset-2">
                {chunks}
              </Link>
            ),
          })}
        </p>
        <div className="flex gap-2">
          {editing && post && (
            <Button type="button" variant="outline" onClick={() => router.push(postPath(post.id))}>
              {t("cancel")}
            </Button>
          )}
          <Button type="submit" disabled={busy} className="min-w-32">
            {pending ? <Loader2 aria-hidden="true" className="animate-spin" /> : null}
            {pending ? t("publishing") : editing ? t("save") : t("publish")}
          </Button>
        </div>
      </div>
    </form>
  );
}

function AltInput({ id, value, onChange, index }: { id: string; value: string; onChange: (v: string) => void; index: number }) {
  const t = useTranslations("Social.composer");
  return (
    <div className="p-3">
      <label htmlFor={id} className="text-xs font-semibold text-navy">
        {t("altLabel", { index })}
      </label>
      <input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        maxLength={socialLimits.altTextMax}
        placeholder={t("altPlaceholder")}
        className={cn(fieldClass, "mt-1 h-10 text-sm")}
      />
    </div>
  );
}

