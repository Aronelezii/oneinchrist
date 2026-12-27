"use client";

import { Avatar as BaseAvatar } from "@base-ui/react/avatar";
import { cn } from "@/lib/cn";
import { getInitials } from "@/lib/initials";

const sizes = {
  sm: "size-8 text-caption",
  md: "size-11 text-body-sm",
  lg: "size-16 text-heading-3",
} as const;

export type AvatarProps = {
  /** The person's name: the accessible name, and the initials when there is no photo. */
  name: string;
  src?: string;
  size?: keyof typeof sizes;
  className?: string;
};

export function Avatar({ name, src, size = "md", className }: AvatarProps) {
  return (
    <BaseAvatar.Root
      role="img"
      aria-label={name}
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-sage-soft font-semibold text-forest select-none",
        sizes[size],
        className,
      )}
    >
      {src && <BaseAvatar.Image src={src} alt="" className="size-full object-cover" />}
      <BaseAvatar.Fallback aria-hidden="true">{getInitials(name)}</BaseAvatar.Fallback>
    </BaseAvatar.Root>
  );
}
