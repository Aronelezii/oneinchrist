import { Info } from "lucide-react";
import { useLocale } from "next-intl";
import { cn } from "@/lib/utils";

/** Prominent notice for drafts, previews and not-yet-available features. */
export function Notice({
  title,
  children,
  className,
  role,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
  role?: "status" | "note";
}) {
  // Set again because a notice can sit inside an article in another language.
  const locale = useLocale();
  return (
    <aside
      lang={locale}
      role={role ?? "note"}
      className={cn(
        "flex gap-4 rounded-2xl border border-gold/50 bg-gold-soft/45 p-5 text-ink sm:p-6",
        className,
      )}
    >
      <Info aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-[#9a7a33]" />
      <div>
        <p className="font-heading font-bold text-navy">{title}</p>
        <div className="mt-1.5 text-[0.95rem] leading-7 text-ink/80">{children}</div>
      </div>
    </aside>
  );
}
