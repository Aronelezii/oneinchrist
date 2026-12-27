import { useTranslations } from "next-intl";
import { routes } from "@/config/routes";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { LogoMark } from "./logo-mark";

export type LogoProps = { tone?: "default" | "on-dark"; href?: string; className?: string };

export function Logo({ tone = "default", href = routes.public.home, className }: LogoProps) {
  const t = useTranslations();
  return (
    <Link
      href={href}
      aria-label={t("Navigation.homeLink")}
      className={cn(
        "inline-flex min-h-11 items-center gap-2.5 rounded-sm text-heading-4 whitespace-nowrap",
        tone === "on-dark" ? "text-on-dark" : "text-forest",
        className,
      )}
    >
      <LogoMark className={cn("size-8", tone === "on-dark" ? "text-sage" : "text-primary")} />
      {t("Common.siteName")}
    </Link>
  );
}
