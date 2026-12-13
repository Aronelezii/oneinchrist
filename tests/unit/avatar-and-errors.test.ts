import { describe, expect, it } from "vitest";
import { checkAvatar, sniffImageType } from "@/lib/account/avatar";
import { authErrorKey } from "@/lib/auth/errors";

const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
const webp = new Uint8Array([0x52, 0x49, 0x46, 0x46, 1, 2, 3, 4, 0x57, 0x45, 0x42, 0x50]);
const svg = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
const gif = new TextEncoder().encode("GIF89a......");

describe("sniffImageType", () => {
  it("recognises JPEG, PNG and WebP by their bytes", () => {
    expect(sniffImageType(jpeg)).toBe("image/jpeg");
    expect(sniffImageType(png)).toBe("image/png");
    expect(sniffImageType(webp)).toBe("image/webp");
  });

  it("rejects SVG, GIF, RIFF non-WebP and truncated input", () => {
    expect(sniffImageType(svg)).toBeNull();
    expect(sniffImageType(gif)).toBeNull();
    expect(sniffImageType(new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x41, 0x56, 0x49, 0x20]))).toBeNull();
    expect(sniffImageType(new Uint8Array([0xff, 0xd8]))).toBeNull();
  });
});

describe("checkAvatar", () => {
  it("accepts a small image whose bytes match its declared type", () => {
    expect(checkAvatar({ size: 40_000, type: "image/webp" }, webp)).toEqual({ ok: true, type: "image/webp", extension: "webp" });
    expect(checkAvatar({ size: 40_000, type: "image/jpeg" }, jpeg)).toMatchObject({ ok: true, extension: "jpg" });
  });

  it("rejects empty and oversized files", () => {
    expect(checkAvatar({ size: 0, type: "image/png" }, png)).toEqual({ ok: false, reason: "missing" });
    expect(checkAvatar({ size: 2 * 1024 * 1024 + 1, type: "image/png" }, png)).toEqual({ ok: false, reason: "tooLarge" });
  });

  it("rejects disguised files", () => {
    expect(checkAvatar({ size: 100, type: "image/png" }, svg)).toEqual({ ok: false, reason: "unsupportedType" });
    expect(checkAvatar({ size: 100, type: "image/svg+xml" }, svg)).toEqual({ ok: false, reason: "unsupportedType" });
    expect(checkAvatar({ size: 100, type: "image/png" }, jpeg)).toEqual({ ok: false, reason: "unsupportedType" });
  });
});

describe("authErrorKey", () => {
  it("maps known Supabase codes to message keys", () => {
    expect(authErrorKey({ code: "invalid_credentials", status: 400 })).toBe("invalidCredentials");
    expect(authErrorKey({ code: "email_not_confirmed", status: 400 })).toBe("emailNotConfirmed");
    expect(authErrorKey({ code: "over_email_send_rate_limit", status: 429 })).toBe("rateLimited");
    expect(authErrorKey({ code: "session_expired", status: 401 })).toBe("sessionExpired");
  });

  it("falls back to a generic key and never exposes raw messages", () => {
    expect(authErrorKey({ code: "user_already_exists", status: 422 })).toBe("generic");
    expect(authErrorKey({ code: undefined, status: 429 })).toBe("rateLimited");
    expect(authErrorKey(null)).toBe("generic");
  });
});
