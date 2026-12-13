import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { settingsSections } from "@/components/account/settings-sections";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { buildPrivatePageMetadata } from "@/lib/metadata";
import { cn } from "@/lib/utils";
import { SettingsHeader } from "./settings-header";

export async function generateMetadata({ params }: PageProps<"/[locale]/settings">): Promise<Metadata> {
  const { locale } = await params;
  return buildPrivatePageMetadata({ locale: locale as AppLocale, page: "settings" });
}

export default function SettingsOverviewPage() {
  const t = useTranslations("Account.settings");
  const sections = settingsSections.filter((s) => s.key !== "overview");
  return (
    <>
      <SettingsHeader title={t("title")} description={t("description")} />
      <ul className="grid gap-4 sm:grid-cols-2">
        {sections.map(({ key, href, icon: Icon }) => (
          <li key={key}>
            <Link
              href={href}
              className="group flex h-full items-start gap-4 rounded-2xl border border-line bg-white p-5 shadow-soft transition-shadow hover:shadow-lift sm:p-6"
            >
              <span
                className={cn(
                  "flex size-11 shrink-0 items-center justify-center rounded-xl",
                  key === "account" ? "bg-destructive/8 text-destructive" : "bg-navy/6 text-navy",
                )}
              >
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2 font-heading text-lg font-bold text-navy">
                  {t(`nav.${key}`)}
                  <ArrowRight aria-hidden="true" className="size-4 text-slate transition-transform group-hover:translate-x-0.5" />
                </span>
                <span className="mt-1 block text-[0.95rem] leading-6 text-slate">{t(`overview.${key}`)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
