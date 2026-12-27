import type { Metadata, Viewport } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { Hanken_Grotesk, Literata } from "next/font/google";
import { notFound } from "next/navigation";
import { locale as rootLocale } from "next/root-params";
import { hasLocale } from "next-intl";
import { siteConfig } from "@/config/site";
import { getLocaleDirection } from "@/i18n/config";
import { routing } from "@/i18n/routing";
import "../globals.css";

const hanken = Hanken_Grotesk({ subsets: ["latin", "latin-ext"], variable: "--font-hanken", display: "swap" });
// Only used for Scripture, so it is not worth preloading on every page.
const literata = Literata({ subsets: ["latin", "latin-ext"], variable: "--font-literata", display: "swap", preload: false });

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = { themeColor: "#f8f7f2", colorScheme: "light" };

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Common");
  return {
    metadataBase: new URL(siteConfig.url),
    title: { default: t("siteName"), template: `%s | ${t("siteName")}` },
    description: t("description"),
    openGraph: { siteName: t("siteName"), type: "website" },
  };
}

export default async function RootLayout({ children }: LayoutProps<"/[locale]">) {
  const locale = await rootLocale();
  if (!hasLocale(routing.locales, locale)) notFound();

  const [t, messages] = await Promise.all([getTranslations("Common"), getMessages()]);

  return (
    <html lang={locale} dir={getLocaleDirection(locale)} className={`${hanken.variable} ${literata.variable}`}>
      <body>
        {/* Client components receive only the shared texts; pages pass anything else as props. */}
        <NextIntlClientProvider messages={{ Common: messages.Common }}>
          <a
            href="#main-content"
            className="sr-only z-60 rounded-md bg-forest px-5 py-3 font-medium text-on-dark focus:not-sr-only focus:fixed focus:start-3 focus:top-3"
          >
            {t("skipToContent")}
          </a>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
