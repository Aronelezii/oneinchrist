import { cacheLife } from "next/cache";
import { getTranslations } from "next-intl/server";
import { Logo } from "@/components/brand/logo";
import { Container } from "@/components/shared/container";
import { publicNavigation } from "@/config/navigation";
import { routes } from "@/config/routes";
import { Link } from "@/i18n/navigation";

async function getCurrentYear() {
  "use cache";
  cacheLife("days");
  return String(new Date().getFullYear());
}

export async function PublicFooter() {
  const [t, year] = await Promise.all([getTranslations("Navigation"), getCurrentYear()]);
  const links = [
    ...publicNavigation.map((item) => ({ href: item.href, label: t(`items.${item.key}`) })),
    { href: routes.public.designSystem, label: t("footer.designSystem") },
  ];

  return (
    <footer className="on-dark bg-forest text-on-dark">
      <Container className="grid gap-10 py-12 sm:py-16 md:grid-cols-[1fr_auto]">
        <div>
          <Logo tone="on-dark" />
          <p className="mt-3 max-w-sm text-on-dark-muted">{t("footer.statement")}</p>
        </div>
        <nav aria-label={t("footer.label")}>
          <ul>
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <p className="text-caption text-on-dark-muted">{t("footer.copyright", { year })}</p>
      </Container>
    </footer>
  );
}
