import { BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

/** Small "read for yourself" list of Bible references. */
export function References({
  label,
  references,
  className,
}: {
  label: string;
  references: string;
  className?: string;
}) {
  return (
    <p className={cn("flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate", className)}>
      <BookOpen aria-hidden="true" className="size-4 text-gold" />
      <span className="font-heading font-semibold text-navy">{label}</span>
      <span>{references}</span>
    </p>
  );
}
