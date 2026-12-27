import { ImageResponse } from "next/og";
import { getTranslations } from "next-intl/server";
import type { AppLocale } from "@/i18n/config";
import { routing } from "@/i18n/routing";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const alt = "One in Christ";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Social preview for every website page: the symbol and the headline. */
export default async function OpenGraphImage({ params }: { params: Promise<{ locale: AppLocale }> }) {
  // Image routes can't read the language from next/root-params, so it is passed on by hand.
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Home.hero" });
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: "0 90px",
          background: "#f8f7f2",
          color: "#202a27",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", fontSize: 76, letterSpacing: "-0.03em", lineHeight: 1.15 }}>
          {t("title")
            .split("\n")
            .map((line) => (
              <div key={line}>{line}</div>
            ))}
        </div>
        <svg width="400" height="400" viewBox="2 2 44 44">
          <path d="M21 2.21V15H3.93A22 22 0 0 1 21 2.21Z" fill="#a9c2ad" />
          <path d="M27 2.21A22 22 0 0 1 44.07 15H27Z" fill="#285b4c" />
          <path d="M45.79 21A22 22 0 0 1 27 45.79V21Z" fill="#a9c2ad" />
          <path d="M21 45.79A22 22 0 0 1 2.21 21H21Z" fill="#193b35" />
        </svg>
      </div>
    ),
    size,
  );
}
