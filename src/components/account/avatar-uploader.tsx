"use client";

import { Camera, LoaderCircle, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState, useTransition } from "react";
import { FormAlert } from "@/components/forms/form-alert";
import { Button } from "@/components/ui/button";
import { removeAvatarAction, uploadAvatarAction, type AvatarResult } from "@/lib/account/actions";
import { avatarRules } from "@/lib/validation/profile";
import { UserAvatar } from "./user-avatar";

/** Largest original the browser will try to resize. */
const MAX_ORIGINAL_BYTES = 15 * 1024 * 1024;

/** Centre-crop to a square and resize in the browser before uploading. */
async function resizeToSquare(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = avatarRules.size;
  canvas.height = avatarRules.size;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas unavailable");
  context.imageSmoothingQuality = "high";
  context.drawImage(
    bitmap,
    (bitmap.width - side) / 2,
    (bitmap.height - side) / 2,
    side,
    side,
    0,
    0,
    avatarRules.size,
    avatarRules.size,
  );
  bitmap.close();
  const toBlob = (type: string, quality: number) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
  // Older Safari cannot encode WebP and silently returns PNG instead.
  const webp = await toBlob("image/webp", 0.88);
  if (webp?.type === "image/webp") return webp;
  const jpeg = await toBlob("image/jpeg", 0.9);
  if (!jpeg) throw new Error("Encoding failed");
  return jpeg;
}

type Message = { tone: "success" | "error"; text: string } | null;

export function AvatarUploader({ initialUrl, name }: { initialUrl: string | null; name: string }) {
  const t = useTranslations("Account.avatar");
  const inputRef = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState(initialUrl);
  const [preview, setPreview] = useState<string | null>(null);
  const [message, setMessage] = useState<Message>(null);
  const [pending, startTransition] = useTransition();
  const [action, setAction] = useState<"upload" | "remove" | null>(null);

  const showError = (reason: Extract<AvatarResult, { status: "error" }>["reason"]) =>
    setMessage({ tone: "error", text: t(`errors.${reason}`) });

  function onFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!(avatarRules.types as readonly string[]).includes(file.type)) return showError("unsupportedType");
    if (file.size > MAX_ORIGINAL_BYTES) return showError("tooLarge");

    setMessage(null);
    setAction("upload");
    startTransition(async () => {
      let blob: Blob;
      try {
        blob = await resizeToSquare(file);
      } catch {
        showError("unsupportedType");
        return;
      }
      if (blob.size > avatarRules.maxBytes) return showError("tooLarge");
      const localPreview = URL.createObjectURL(blob);
      setPreview(localPreview);

      const formData = new FormData();
      const extension = blob.type === "image/webp" ? "webp" : "jpg";
      formData.set("avatar", new File([blob], `avatar.${extension}`, { type: blob.type }));
      const result = await uploadAvatarAction(formData);
      URL.revokeObjectURL(localPreview);
      setPreview(null);
      if (result.status === "success") {
        setUrl(result.avatarUrl);
        setMessage({ tone: "success", text: t("success") });
      } else {
        showError(result.reason);
      }
    });
  }

  function onRemove() {
    setMessage(null);
    setAction("remove");
    startTransition(async () => {
      const result = await removeAvatarAction();
      if (result.status === "success") {
        setUrl(null);
        setMessage({ tone: "success", text: t("removed") });
      } else {
        showError(result.reason);
      }
    });
  }

  return (
    <div>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="relative w-fit">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element -- local blob preview
            <img src={preview} alt="" className="size-24 rounded-full object-cover" />
          ) : (
            <UserAvatar url={url} name={name} alt={t("alt", { name })} size={96} />
          )}
          {pending && (
            <span className="absolute inset-0 flex items-center justify-center rounded-full bg-navy/45">
              <LoaderCircle aria-hidden="true" className="size-7 animate-spin text-white" />
            </span>
          )}
        </div>
        <div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" disabled={pending} onClick={() => inputRef.current?.click()}>
              <Camera aria-hidden="true" />
              {pending && action === "upload" ? t("uploading") : url ? t("change") : t("upload")}
            </Button>
            {url && (
              <Button type="button" variant="ghost" disabled={pending} onClick={onRemove} className="text-destructive hover:text-destructive">
                <Trash2 aria-hidden="true" />
                {pending && action === "remove" ? t("removing") : t("remove")}
              </Button>
            )}
          </div>
          <p className="mt-2.5 text-sm leading-6 text-slate">{t("hint")}</p>
          <input
            ref={inputRef}
            type="file"
            accept={avatarRules.types.join(",")}
            onChange={onFileChange}
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
          />
        </div>
      </div>
      <div aria-live="polite" className="empty:hidden mt-4">
        {message && <FormAlert tone={message.tone}>{message.text}</FormAlert>}
      </div>
    </div>
  );
}
