import { cn } from "@/lib/utils";

/**
 * The One in Christ symbol: a simple cross whose gold crossbeam marks
 * the meeting point — many people, made one in Christ.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={cn("size-9", className)}
    >
      <rect width="40" height="40" rx="11" className="fill-navy" />
      <path d="M20 8.5v23" className="stroke-white" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M12.5 16h15" className="stroke-gold" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
}
