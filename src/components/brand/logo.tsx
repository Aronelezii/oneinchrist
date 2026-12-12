import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { LogoMark } from "./logo-mark";

type LogoProps = {
  /** Accessible name for the home link (translated). */
  label: string;
  tone?: "dark" | "light";
  className?: string;
  onClick?: () => void;
};

export function Logo({ label, tone = "dark", className, onClick }: LogoProps) {
  return (
    <Link
      href="/"
      aria-label={label}
      onClick={onClick}
      className={cn(
        "group inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-offset-4",
        className,
      )}
    >
      <LogoMark className="transition-transform duration-300 group-hover:-rotate-3" />
      <span
        className={cn(
          "font-heading text-[1.05rem] leading-none font-extrabold tracking-[-0.02em] whitespace-nowrap",
          tone === "dark" ? "text-navy" : "text-white",
        )}
      >
        One in Christ
      </span>
    </Link>
  );
}
