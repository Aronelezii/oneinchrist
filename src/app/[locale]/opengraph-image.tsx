import { ImageResponse } from "next/og";
import { getTranslations } from "next-intl/server";
import { routing, type AppLocale } from "@/i18n/routing";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export async function generateImageMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as AppLocale, namespace: "Metadata" });
  return [{ id: "default", alt: t("ogImageAlt"), size, contentType }];
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

/** Branded social sharing card, rendered at build time. */
export default async function OpengraphImage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as AppLocale, namespace: "Home.hero" });
  const tCommon = await getTranslations({ locale: locale as AppLocale, namespace: "Common" });

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "linear-gradient(135deg, #172B4D 0%, #101D35 70%)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <svg width="64" height="64" viewBox="0 0 40 40">
            <rect width="40" height="40" rx="11" fill="#294C78" />
            <path d="M20 8.5v23" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M12.5 16h15" stroke="#D5B36A" strokeWidth="2.8" strokeLinecap="round" />
          </svg>
          <div style={{ fontSize: 34, fontWeight: 800, letterSpacing: -1 }}>One in Christ</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2, maxWidth: 980 }}>
            {t("title")}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 30, color: "#D5B36A" }}>
            <div style={{ width: 48, height: 2, background: "#D5B36A" }} />
            {tCommon("tagline")}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
