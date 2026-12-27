import { UserRound } from "lucide-react";
import { Photo } from "@/components/shared/photo";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/cn";
import type { Member } from "../types/community";

const tones = { forest: "bg-forest text-on-dark", green: "bg-green text-on-dark", sage: "bg-sage text-forest" } as const;
const sizes = { sm: "size-8", md: "size-11", lg: "size-16", xl: "size-24 sm:size-28" } as const;

export type MemberPictureProps = {
  /** null for someone who asked not to be named. */
  member: Member | null;
  size?: keyof typeof sizes;
  className?: string;
};

/** Always beside the person's name, so it is hidden from screen readers. */
export function MemberPicture({ member, size = "md", className }: MemberPictureProps) {
  const shape = cn("shrink-0 rounded-full", sizes[size], className);
  if (!member) {
    return (
      <span aria-hidden="true" className={cn(shape, "grid place-items-center border border-dashed border-line-strong bg-surface text-ink-muted")}>
        <UserRound className="size-1/2" />
      </span>
    );
  }
  if ("photo" in member.picture) return <Photo id={member.picture.photo} sizes="7rem" decorative className={shape} />;
  return (
    <span aria-hidden="true" className="contents">
      <Avatar name={member.name} size={size === "xl" ? "lg" : size} className={cn(shape, tones[member.picture.tone], size === "xl" && "text-heading-1")} />
    </span>
  );
}
