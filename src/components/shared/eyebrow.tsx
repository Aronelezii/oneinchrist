import { cn } from "@/lib/utils";

export function Eyebrow({
  children,
  tone = "dark",
  className,
}: {
  children: React.ReactNode;
  tone?: "dark" | "light";
  className?: string;
}) {
  return (
    <p
      className={cn(
        "inline-flex items-center gap-2.5 text-eyebrow",
        tone === "dark" ? "text-blue" : "text-gold",
        className,
      )}
    >
      <span aria-hidden="true" className="h-px w-6 bg-gold" />
      {children}
    </p>
  );
}
