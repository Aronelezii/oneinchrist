import { avatarRules } from "@/lib/validation/profile";

export type AvatarType = (typeof avatarRules.types)[number];

const extensions: Record<AvatarType, "jpg" | "png" | "webp"> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/**
 * Identify an image by its first bytes rather than trusting the file name or
 * the browser-supplied MIME type. Only JPEG, PNG and WebP are recognised, so
 * SVG (which can carry scripts), HTML and everything else is rejected.
 */
export function sniffImageType(bytes: Uint8Array): AvatarType | null {
  const startsWith = (sig: number[], offset = 0) => sig.every((b, i) => bytes[offset + i] === b);
  if (bytes.length >= 3 && startsWith([0xff, 0xd8, 0xff])) return "image/jpeg";
  if (bytes.length >= 8 && startsWith([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png";
  if (bytes.length >= 12 && startsWith([0x52, 0x49, 0x46, 0x46]) && startsWith([0x57, 0x45, 0x42, 0x50], 8)) {
    return "image/webp";
  }
  return null;
}

export type AvatarCheck =
  | { ok: true; type: AvatarType; extension: "jpg" | "png" | "webp" }
  | { ok: false; reason: "missing" | "tooLarge" | "unsupportedType" };

/** Validate an uploaded avatar's size, declared type and actual content. */
export function checkAvatar(file: { size: number; type: string }, head: Uint8Array): AvatarCheck {
  if (file.size === 0) return { ok: false, reason: "missing" };
  if (file.size > avatarRules.maxBytes) return { ok: false, reason: "tooLarge" };
  const declared = (avatarRules.types as readonly string[]).includes(file.type);
  const actual = sniffImageType(head);
  if (!declared || !actual || actual !== file.type) return { ok: false, reason: "unsupportedType" };
  return { ok: true, type: actual, extension: extensions[actual] };
}
