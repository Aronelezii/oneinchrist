import Image from "next/image";
import { useTranslations } from "next-intl";
import { Photo } from "@/components/shared/photo";
import { getMember } from "@/features/community/data";
import { MemberPicture } from "@/features/community/components/member-picture";
import { cn } from "@/lib/cn";
import { demoOnline } from "../data/demo-connections";
import type { Conversation, GroupImage } from "../types/communication";

const groupSizes = { sm: "size-8 rounded-sm", md: "size-11 rounded-md", lg: "size-16 rounded-lg", xl: "size-24 rounded-xl" } as const;

type Size = keyof typeof groupSizes;

/** Groups are square and people are round, so they are told apart at a glance. */
export function GroupPicture({ image, size = "md", className }: { image: GroupImage; size?: Size; className?: string }) {
  const shape = cn("shrink-0", groupSizes[size], className);
  if ("photo" in image) return <Photo id={image.photo} sizes="7rem" decorative className={shape} />;
  return (
    <span className={cn("relative block overflow-hidden bg-surface-muted", shape)}>
      <Image src={image.url} alt="" fill unoptimized className="object-cover" />
    </span>
  );
}

/** Always beside the name, so only the online state is announced. */
export function ConversationPicture({ conversation, size = "md" }: { conversation: Conversation; size?: Size }) {
  const t = useTranslations("Messaging.conversation");
  if (conversation.kind === "group") return <GroupPicture image={conversation.image} size={size} />;
  return (
    <span className="relative shrink-0">
      <MemberPicture member={getMember(conversation.id) ?? null} size={size} />
      {demoOnline.includes(conversation.id) && (
        <span title={t("online")} className="absolute end-0 bottom-0 size-3.5 rounded-full border-2 border-surface bg-success">
          <span className="sr-only">{t("online")}</span>
        </span>
      )}
    </span>
  );
}
