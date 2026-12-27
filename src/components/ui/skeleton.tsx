import { cn } from "@/lib/cn";

/** Holds the shape of content that is loading. Wrap a group in LoadingState. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("h-4 animate-pulse rounded-sm bg-line", className)} />;
}
