import { useTranslations } from "next-intl";
import { Logo } from "@/components/brand/logo";
import { Link } from "@/i18n/navigation";
import { contentRoutes } from "@/lib/content/paths";
import { planRoutes } from "@/lib/plans/paths";
import { authRoutes, routes, siteConfig } from "@/lib/site";

export function SiteFooter({ year }: { year: number }) {
  const t = useTranslations("Footer");
  const tNav = useTranslations("Navigation");
  const tCommon = useTranslations("Common");

  const columns = [
    {
      title: t("explore"),
      links: [
        { href: routes.discoverJesus, label: tNav("discoverJesus") },
        { href: routes.community, label: tNav("community") },
        { href: routes.bible, label: tNav("bible") },
        { href: routes.grow, label: tNav("grow") },
        { href: planRoutes.home, label: tNav("growMenu.readingPlans") },
        { href: contentRoutes.devotionals, label: tNav("growMenu.devotionals") },
        { href: contentRoutes.articles, label: tNav("growMenu.articles") },
        { href: routes.churches, label: tNav("churches") },
      ],
    },
    {
      title: t("organization"),
      links: [
        { href: routes.about, label: tNav("aboutMenu.about") },
        { href: routes.mission, label: tNav("aboutMenu.mission") },
        { href: routes.statementOfFaith, label: tNav("aboutMenu.statementOfFaith") },
        { href: routes.contact, label: tNav("aboutMenu.contact") },
        { href: authRoutes.register, label: t("register") },
        { href: authRoutes.login, label: t("login") },
      ],
    },
    {
      title: t("legal"),
      links: [
        { href: routes.privacy, label: t("privacy") },
        { href: routes.terms, label: t("terms") },
        { href: `${routes.about}#photo-credits`, label: t("photoCredits") },
      ],
    },
  ];

  return (
    <footer className="relative overflow-hidden bg-navy-deep text-white">
      <div aria-hidden="true" className="absolute inset-0 bg-grain opacity-60" />
      <div className="relative mx-auto max-w-7xl px-5 pt-16 pb-10 sm:px-8 lg:pt-20">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Logo label={tNav("homeLink")} tone="light" />
            <p className="mt-5 font-serif text-lg text-gold italic">{tCommon("tagline")}</p>
            <p className="mt-4 max-w-md text-[0.95rem] leading-7 text-white/65">{t("mission")}</p>

            <div className="mt-8">
              <h2 className="text-eyebrow text-white/50">{t("social")}</h2>
              {siteConfig.social.length > 0 ? (
                <ul className="mt-3 flex gap-3">
                  {siteConfig.social.map((s) => (
                    <li key={s.href}>
                      <a href={s.href} className="text-white/80 hover:text-white" rel="me noopener">
                        {s.label}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 max-w-sm text-sm leading-6 text-white/50">{t("socialNote")}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-7">
            {columns.map((col) => (
              <nav key={col.title} aria-label={col.title}>
                <h2 className="text-eyebrow text-white/50">{col.title}</h2>
                <ul className="mt-4 space-y-1">
                  {col.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="inline-flex min-h-10 items-center text-[0.95rem] text-white/80 transition-colors hover:text-gold"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-white/10 pt-8 text-sm text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>{t("copyright", { year })}</p>
          <p className="max-w-xl sm:text-right">{tCommon("scriptureAttribution")}</p>
        </div>
      </div>
    </footer>
  );
}
