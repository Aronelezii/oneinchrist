import Image from "next/image";
import { cn } from "@/lib/utils";

const initialsOf = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "?";

/** Local Supabase (http://127.0.0.1) cannot go through the image optimizer. */
const isLocal = (url: string) => /^http:\/\/(localhost|127\.0\.0\.1)(:|\/)/.test(url);

/** Profile photo, or the member's initials when there is no photo. */
export function UserAvatar({
  url,
  name,
  alt,
  size = 48,
  className,
}: {
  url: string | null;
  name: string;
  /** Accessible description; leave empty when the name is shown next to it. */
  alt?: string;
  size?: number;
  className?: string;
}) {
  const style = { width: size, height: size };
  if (url) {
    return (
      <Image
        src={url}
        alt={alt ?? ""}
        width={size}
        height={size}
        sizes={`${size}px`}
        unoptimized={isLocal(url)}
        className={cn("shrink-0 rounded-full bg-canvas object-cover", className)}
        style={style}
      />
    );
  }
  return (
    <span
      role={alt ? "img" : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-navy font-heading font-bold text-white select-none",
        className,
      )}
      style={{ ...style, fontSize: Math.max(12, Math.round(size * 0.36)) }}
    >
      {initialsOf(name)}
    </span>
  );
}
