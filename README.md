# One in Christ — Phase 1

**One Gospel. One Community. One Mission.**

The public website for One in Christ, a Christian digital platform that helps people discover Jesus Christ, grow in faith, connect with other believers, and share the Gospel. Phase 1 is the public website only: it has no database, no user accounts, and no backend services.

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack, Cache Components + Partial Prefetching) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4 with design tokens in `src/app/globals.css` |
| UI primitives | shadcn/ui (Base UI flavour): button, dropdown menu, sheet, input, textarea, label |
| Icons | Lucide React |
| i18n | next-intl 4 with `next/root-params` |
| Fonts | Manrope (headings), Inter (interface), Lora (Scripture and editorial), via `next/font` |

## Getting started

Requirements: Node.js 20.9 or newer (tested on Node 24) and npm.

```bash
npm install
cp .env.example .env.local   # optional: set NEXT_PUBLIC_SITE_URL
npm run dev                  # http://localhost:3000
```

### Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build (all pages are statically prerendered) |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint (Next.js core-web-vitals and TypeScript rules) |
| `npm run typecheck` | Generate route types, then run `tsc --noEmit` |
| `npm run check:links -- http://localhost:3000` | Crawl a running site and verify every internal link and `#anchor` |

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | In production | The site's public base URL, with no trailing slash. It is used for canonical URLs, Open Graph tags, `sitemap.xml` and `robots.txt`. It defaults to `http://localhost:3000`. **No official domain has been chosen yet.** |

## Project structure

```
src/
  app/
    [locale]/                 Root layout (html/body), all public pages
      page.tsx                Home
      discover-jesus/         Introductory Gospel guide
      about/  mission/  statement-of-faith/  contact/
      join/                   "Accounts coming soon" page (Sign in / Join destination)
      privacy/  terms/        Draft legal pages
      opengraph-image.tsx     Generated social sharing card
      not-found.tsx, [...rest]/  Localized 404
    sitemap.ts  robots.ts  manifest.ts  icon.svg  globals.css
  components/
    brand/      Logo and symbol
    layout/     Header, footer, mobile nav, language switcher, About dropdown
    home/       Homepage sections, one file each
    discover/   Discover Jesus page sections
    contact/    Contact form (client-side validation)
    shared/     Reusable building blocks: Section, SectionHeading, PageHero, Photo,
                ScriptureQuote, ButtonLink, Notice, StatusBadge, References, ...
    ui/         shadcn/ui primitives
  i18n/         Locale registry, routing, navigation helpers, request config
  messages/     en.json: all user-facing copy
  lib/          Site config, routes, metadata builder, image registry, content maps
  types/        next-intl type augmentation (typed message keys)
  proxy.ts      next-intl locale routing (Next 16 "proxy", formerly middleware)
scripts/check-links.mjs
```

## Internationalization

- Every piece of user-facing text is in `src/messages/en.json`. Components get their copy from translations, and the TypeScript build checks message keys.
- Locales are registered in `src/i18n/config.ts`. Only `en` is enabled. `sq`, `sv`, `de`, `es`, `fr` and `pt` are registered as planned and appear as "Coming soon" in the language selector.
- URLs use `localePrefix: "as-needed"`: English lives at `/about`, and future languages will live at `/sv/about`, `/de/about` and so on.
- **To add a language:** create a *complete, reviewed* `src/messages/<code>.json` (the same keys as `en.json`), then set `enabled: true` for it in `src/i18n/config.ts`. Routing, the selector, `hreflang` alternates and the sitemap update automatically. Scripture texts in the `Scripture` namespace must come from a properly licensed translation in that language.
- Dates use locale-aware formatting (`useFormatter`). Layouts use flexible widths so longer translations have room.

## Content integrity

- **Scripture:** every displayed quotation is from the **World English Bible (WEB, public domain)**. Each one was checked word for word against the WEB text from bible-api.com, and each shows its reference and the translation. Other passages are *cited by reference only*. Verse texts are in `messages/en.json → Scripture`.
- **Photography:** free photos from Unsplash under the Unsplash License, served from Unsplash's CDN. Photographers are credited at `/about#photo-credits`. The registry is `src/lib/images.ts`. To self-host, put files in `public/images/` and change the `src` values.
- **No fabricated content:** there are no testimonials, partners, endorsements, social accounts, contact addresses or user posts. The community preview is clearly labelled as an illustrative design with skeleton content.
- **Drafts:** the Statement of Faith is marked as a draft that qualified theological leaders must review. Privacy and Terms are marked as drafts that must be **legally reviewed before launch**.

## SEO

Each page has its own title and description, a canonical URL, `hreflang` alternates (including `x-default`), Open Graph and Twitter cards with a generated 1200×630 image, plus `sitemap.xml`, `robots.txt`, a web manifest and an SVG favicon. Headings follow a single-`h1` hierarchy, and every content image has descriptive alt text (also translatable, under `Images`).

## Accessibility

There is a skip link and semantic landmarks. Keyboard-accessible dropdowns and the mobile dialog come from Base UI. Focus styles are visible, the current page is marked with `aria-current`, and the decorative product preview is hidden from assistive technology with a visible caption. The contact form's labels, errors and live region are linked with ARIA, and focus moves to the first invalid field. Animations respect `prefers-reduced-motion`.

## Deployment

The app is a standard Next.js app and deploys to Vercel or any Node.js host with no extra configuration:

1. Set `NEXT_PUBLIC_SITE_URL` to the production URL.
2. `npm ci && npm run build && npm start` (or connect the repository to Vercel).
3. Allow outbound HTTPS to `images.unsplash.com`, which the image optimizer needs, or self-host the photos.

## Not yet implemented (by design in Phase 1)

- User accounts, sign-in and registration. "Sign in" and "Join" lead to `/join`, which explains that accounts are coming.
- Submitting the contact form. The form validates input but states clearly that nothing is sent. Connect it to a form service or a route handler in `handleSubmit` (`src/components/contact/contact-form.tsx`), reusing `validateContact` on the server.
- The community and social features, the Bible reader, devotionals, studies, and the church and ministry network. These are introduced on the homepage as "in development".
- Translations other than English.
- Official social media links: add them to `siteConfig.social` when the accounts exist.
- A final legal entity, privacy policy, terms and an adopted Statement of Faith.
