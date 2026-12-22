import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

/** Profile photos are served from the Supabase Storage public URL. */
function supabaseImagePattern() {
  const raw = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!raw) return [];
  try {
    const url = new URL(raw);
    return [
      {
        protocol: url.protocol.replace(":", "") as "http" | "https",
        hostname: url.hostname,
        port: url.port,
        pathname: "/storage/v1/object/public/avatars/**",
      },
    ];
  } catch {
    return [];
  }
}

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Photos are resized in the browser first. A post may carry up to four
    // images of at most 3 MB each (checked again by the Server Action and by
    // Storage); profile photos are limited to 2 MB.
    serverActions: { bodySizeLimit: "13mb" },
  },
  // Bible text is read from disk when a chapter or search is requested.
  outputFileTracingIncludes: {
    "/**": ["./data/bible/**/*.json"],
  },
  // Render's free plan (512 MB) runs out of memory during the type-check
  // step of `next build`. Render sets RENDER=true, so only builds there skip
  // it; run `npm run typecheck` locally before pushing.
  typescript: {
    ignoreBuildErrors: process.env.RENDER === "true",
  },
  // Phase 3 profile addresses moved to /profile/<username>.
  async redirects() {
    return [
      { source: "/u/:username", destination: "/profile/:username", permanent: true },
      { source: "/en/u/:username", destination: "/profile/:username", permanent: true },
      { source: "/:locale(sq|sv)/u/:username", destination: "/:locale/profile/:username", permanent: true },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/photo-*",
      },
      ...supabaseImagePattern(),
    ],
  },
};

export default withNextIntl(nextConfig);
