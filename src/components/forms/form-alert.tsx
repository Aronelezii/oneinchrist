import { CircleAlert, CircleCheck, Info } from "lucide-react";
import { cn } from "@/lib/utils";

const tones = {
  error: { icon: CircleAlert, className: "border-destructive/25 bg-destructive/6 text-destructive", role: "alert" },
  success: { icon: CircleCheck, className: "border-success/25 bg-success/8 text-[#1d6b45]", role: "status" },
  info: { icon: Info, className: "border-gold/50 bg-gold-soft/45 text-ink", role: "status" },
} as const;

/** Form-level message. Errors are announced immediately; others politely. */
export function FormAlert({
  tone,
  title,
  children,
  className,
  tabIndex,
  ref,
}: {
  tone: keyof typeof tones;
  title?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  tabIndex?: number;
  ref?: React.Ref<HTMLDivElement>;
}) {
  const { icon: Icon, className: toneClass, role } = tones[tone];
  return (
    <div
      ref={ref}
      role={role}
      tabIndex={tabIndex}
      className={cn("flex gap-3 rounded-xl border px-4 py-3.5 text-sm leading-6 focus:outline-none", toneClass, className)}
    >
      <Icon aria-hidden="true" className="mt-0.5 size-4.5 shrink-0" />
      <div>
        {title && <p className="font-heading font-bold">{title}</p>}
        {children && <div className={cn(title && "mt-0.5", tone === "info" && "text-ink/80")}>{children}</div>}
      </div>
    </div>
  );
}
