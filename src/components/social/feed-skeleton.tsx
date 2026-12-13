import { cn } from "@/lib/utils";

/** Placeholder posts while a feed loads. */
export function FeedSkeleton({ count = 3, className }: { count?: number; className?: string }) {
  return (
    <div aria-hidden="true" className={cn("space-y-4", className)}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-6">
          <div className="flex items-center gap-3">
            <div className="size-11 animate-pulse rounded-full bg-line motion-reduce:animate-none" />
            <div className="space-y-2">
              <div className="h-3.5 w-36 animate-pulse rounded-full bg-line motion-reduce:animate-none" />
              <div className="h-3 w-24 animate-pulse rounded-full bg-canvas motion-reduce:animate-none" />
            </div>
          </div>
          <div className="mt-5 space-y-2.5">
            <div className="h-3.5 w-full animate-pulse rounded-full bg-canvas motion-reduce:animate-none" />
            <div className="h-3.5 w-11/12 animate-pulse rounded-full bg-canvas motion-reduce:animate-none" />
            <div className="h-3.5 w-2/3 animate-pulse rounded-full bg-canvas motion-reduce:animate-none" />
          </div>
        </div>
      ))}
    </div>
  );
}
