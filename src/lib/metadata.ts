import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { getPathname } from "@/i18n/navigation";

type PageText = {
  title: string;
  description: string;
  /** Address without a language prefix, from config/routes.ts. */
  path: string;
  /** Use the title as it is, without the site name after it. */
  absoluteTitle?: boolean;
};

/** Title, description, canonical address and social preview for a website page. */
export async function createPageMetadata({ title, description, path, absoluteTitle }: PageText): Promise<Metadata> {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("Common")]);
  const url = getPathname({ locale, href: path });
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: url },
    // Next.js replaces openGraph as a whole, so the site-wide values are repeated here.
    openGraph: {
      title,
      description,
      url,
      siteName: t("siteName"),
      locale,
      type: "website",
      // Drawn by app/[locale]/opengraph-image.tsx.
      images: [{ url: getPathname({ locale, href: "/opengraph-image" }), width: 1200, height: 630, alt: t("siteName") }],
    },
    twitter: { card: "summary_large_image", title, description },
  };
}
