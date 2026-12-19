import type { Metadata, Viewport } from "next";
import { Inter, Lora, Manrope } from "next/font/google";
import { notFound } from "next/navigation";
import { cacheLife } from "next/cache";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getLocaleDefinition } from "@/i18n/config";
import { routing } from "@/i18n/routing";
import { siteConfig } from "@/lib/site";
import "../globals.css";

const inter = Inter({ subsets: ["latin", "latin-ext"], variable: "--font-inter", display: "swap" });
const manrope = Manrope({
  subsets: ["latin", "latin-ext"],
  variable: "--font-manrope",
  display: "swap",
});
const lora = Lora({
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
  variable: "--font-lora",
  display: "swap",
});

/** Namespaces needed by client components; everything else stays on the server. */
const clientNamespaces = [
  "Navigation",
  "LanguageSwitcher",
  "Common",
  "Contact",
  "Auth",
  "Account",
  "Validation",
  "Social",
  "BibleBooks",
  "BibleReader",
  "Reading",
  "PlanProgress",
] as const;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: "#172B4D",
  colorScheme: "light",
};

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: hasLocale(routing.locales, locale) ? locale : routing.defaultLocale, namespace: "Metadata" });
  return {
    metadataBase: new URL(siteConfig.url),
    applicationName: t("siteName"),
    title: { default: t("defaultTitle"), template: t("titleTemplate") },
    description: t("defaultDescription"),
    openGraph: { siteName: t("siteName"), type: "website" },
    twitter: { card: "summary_large_image" },
    formatDetection: { telephone: false, email: false, address: false },
  };
}

async function getCurrentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  const [messages, tCommon, year] = await Promise.all([
    getMessages(),
    getTranslations("Common"),
    getCurrentYear(),
  ]);
  const clientMessages = Object.fromEntries(
    clientNamespaces.map((ns) => [ns, messages[ns]]),
  );

  return (
    <html
      lang={locale}
      dir={getLocaleDefinition(locale)?.dir ?? "ltr"}
      className={`${inter.variable} ${manrope.variable} ${lora.variable}`}
    >
      <body className="flex min-h-dvh flex-col">
        <NextIntlClientProvider messages={clientMessages}>
          <a
            href="#main-content"
            className="sr-only z-50 rounded-full bg-navy px-5 py-3 font-heading text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
          >
            {tCommon("skipToContent")}
          </a>
          <SiteHeader />
          <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
            {children}
          </main>
          <SiteFooter year={year} />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
