import { cn } from "@/lib/utils";

/** Small pill marking features that are not live yet. */
export function StatusBadge({
  children,
  tone = "dark",
  className,
}: {
  children: React.ReactNode;
  tone?: "dark" | "light";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex w-fit shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 font-heading text-xs font-semibold",
        tone === "dark"
          ? "border-line bg-white text-navy"
          : "border-white/15 bg-white/5 text-white/80",
        className,
      )}
    >
      <span aria-hidden="true" className="relative flex size-2">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-gold opacity-60 motion-reduce:hidden" />
        <span className="relative inline-flex size-2 rounded-full bg-gold" />
      </span>
      {children}
    </span>
  );
}
