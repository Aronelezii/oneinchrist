import { useTranslations } from "next-intl";
import { LoadingState } from "@/components/shared/loading-state";
import { Skeleton } from "@/components/ui/skeleton";

/** The outline of a page of posts. */
export function FeedSkeleton() {
  const t = useTranslations("Common");
  return (
    <LoadingState label={t("loading")} className="grid gap-5">
      <Skeleton className="h-9 w-56" />
      <Skeleton className="h-11" />
      {[0, 1].map((item) => (
        <div key={item} className="grid gap-3 rounded-lg border bg-surface p-6">
          <Skeleton className="h-11 w-48" />
          <Skeleton />
          <Skeleton className="w-3/4" />
        </div>
      ))}
    </LoadingState>
  );
}
