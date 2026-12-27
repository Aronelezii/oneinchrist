import { cacheLife } from "next/cache";
import { getTranslations } from "next-intl/server";
import { Logo } from "@/components/brand/logo";
import { Container } from "@/components/shared/container";
import { footerNavigation, legalNavigation } from "@/config/navigation";
import { Link } from "@/i18n/navigation";

const linkStyles = "inline-flex min-h-11 items-center underline-offset-4 hover:underline";

async function getCurrentYear() {
  "use cache";
  cacheLife("days");
  return String(new Date().getFullYear());
}

export async function PublicFooter() {
  const [t, year] = await Promise.all([getTranslations("Navigation"), getCurrentYear()]);

  return (
    <footer className="on-dark bg-forest text-on-dark">
      <Container className="py-14 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_2fr] lg:gap-20">
          <div>
            <Logo tone="on-dark" />
            <p className="mt-4 max-w-sm text-body-lg">{t("footer.statement")}</p>
            <p className="mt-4 max-w-sm text-body-sm text-on-dark-muted">{t("footer.contactNote")}</p>
          </div>
          <div className="grid gap-x-8 gap-y-10 min-[26rem]:grid-cols-2 md:grid-cols-3">
            {footerNavigation.map(({ key, items }) => (
              <nav key={key} aria-labelledby={`footer-${key}`}>
                <h2 id={`footer-${key}`} className="text-body-sm font-normal text-on-dark-muted">
                  {t(`footer.groups.${key}`)}
                </h2>
                <ul className="mt-2">
                  {items.map((item) => (
                    <li key={item.key}>
                      <Link href={item.href} className={linkStyles}>
                        {t(`items.${item.key}`)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
        <div className="mt-14 flex flex-wrap items-center justify-between gap-x-10 gap-y-3 border-t border-line-dark pt-6 text-body-sm">
          <p className="text-on-dark-muted">{t("footer.copyright", { year })}</p>
          <nav aria-label={t("footer.legalLabel")}>
            <ul className="flex flex-wrap gap-x-7">
              {legalNavigation.map((item) => (
                <li key={item.key}>
                  <Link href={item.href} className={linkStyles}>
                    {t(`items.${item.key}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </Container>
    </footer>
  );
}
