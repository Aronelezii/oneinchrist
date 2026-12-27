import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/ui/skeleton";

/** Outline of a conversation while it opens. */
export function ConversationSkeleton() {
  const t = useTranslations("Common");
  return (
    <div role="status" className="flex min-w-0 flex-1 flex-col">
      <span className="sr-only">{t("loading")}</span>
      <div className="flex min-h-header items-center gap-3 border-b bg-surface px-5">
        <Skeleton className="size-11 rounded-full" />
        <Skeleton className="h-5 w-40" />
      </div>
      <div className="mx-auto grid w-full max-w-3xl content-end gap-4 p-6">
        <Skeleton className="h-16 w-3/5" />
        <Skeleton className="h-12 w-1/2 justify-self-end" />
        <Skeleton className="h-20 w-2/3" />
      </div>
    </div>
  );
}
