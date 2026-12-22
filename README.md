# One in Christ — Phase 9

**One Gospel. One Community. One Mission.**

The website for One in Christ, a Christian digital platform that helps people discover Jesus Christ, grow in faith, connect with other believers, and share the Gospel. Phases 1 and 2 built the public website and preview pages for planned features. **Phase 3 adds user accounts:** registration with email verification, sign-in, password reset, profiles with photos, privacy settings, onboarding, a personal dashboard, account settings and account deletion, backed by Supabase Auth, Postgres (with Row Level Security) and Storage. **Phase 4 adds the Christian social network:** a community feed, posts with photos and Bible verses, comments and replies, likes, follows, bookmarks, hashtags, search, notifications, blocking and muting, reporting, a moderation dashboard with an audit trail, and appeals. **Phase 5 adds the Bible reading platform:** the whole Bible in a licensed translation, navigation by book and chapter, search, a comfortable reader, private highlights, bookmarks and notes, reading history and progress, a verse of the day, and sharing to the community. **Phase 6 extends the Bible section:** short addresses for every book and chapter, popular books and passages, Scripture collections, search suggestions, a scroll indicator in the reader, and recent chapters and favourite books kept in the browser. **Phase 7 adds devotionals and articles**, and **Phase 8 adds Bible reading plans:** 16 demonstration plans with a page for every day, progress, a calendar, reflections and reminder settings, kept in the browser. **Phase 9 completes authentication and accounts:** first and last name at sign-up, time zone and account status on every profile, a full Account settings page (personal information, photo, language, time zone, verified email change, account details), a password strength meter, a resend cooldown, recovery-only password resets, expired-session messages, and sign-in screens in Albanian and Swedish. The whole interface has since been translated into both languages. Groups, messaging, prayer requests, video and live streams are not built yet.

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
| Accounts | Supabase Auth (email + password), Postgres with Row Level Security, Storage; `@supabase/ssr` for cookie sessions |
| Validation | Zod 4, the same schemas in the browser and in Server Actions |
| Tests | Vitest; database policies run against real Postgres in-process via PGlite |

## Getting started

Requirements: Node.js 20.9 or newer (tested on Node 24) and npm.

```bash
npm install
cp .env.example .env.local   # add Supabase keys to enable accounts
npm run dev                  # http://localhost:3000
```

Without Supabase keys the public site works normally, and the account pages show a notice that accounts aren’t switched on yet. To enable accounts, follow [Supabase setup](#supabase-setup).

To check the production build locally:

```bash
npm run build
npm start                    # http://localhost:3000
npm run check:links -- http://localhost:3000
```

## Pages

| Route | Purpose |
| --- | --- |
| `/` | Home: hero, mission, four pillars, Discover Jesus, Bible and growth, community, churches, Gospel-sharing, final CTA |
| `/discover-jesus` | Eight questions, from “Who is Jesus?” to “How can I begin a relationship with Jesus?”, with Bible references and no registration |
| `/community` | Home feed. Members get the **For you**, **Following** and **Latest** tabs; visitors see public posts and an invitation to join |
| `/community/latest`, `/community/following` | The Latest and Following feeds (Following requires sign-in) |
| `/community/create` | Create a post: text, testimony or Bible verse, up to 4 photos with descriptions, a category and who can see it, with a preview |
| `/community/post/<id>`, `/community/post/<id>/edit` | One post with its comments; editing (author only) |
| `/community/explore` | Search people, posts and hashtags; browse by category; most-liked public posts of the last 7 days; newest posts |
| `/community/hashtag/<tag>` | Posts with a hashtag |
| `/community/bookmarks` | Your saved posts (private to you) |
| `/community/guidelines` | Community guidelines, reporting, moderation and appeals |
| `/notifications` | Likes, comments, replies, new followers and moderation decisions; mark one or all as read |
| `/profile/<username>` and `/followers`, `/following` | A member’s profile, posts and follow lists, shown only as their privacy settings allow (never their email) |
| `/admin/moderation` | Reports queue, appeals and action history, for moderators and administrators only |
| `/bible` | Bible home: continue reading, verse of the day, all books, search, your study, translation choice |
| `/bible/<book>/<chapter>` | The reader in the default translation, for example `/bible/john/3#v16`. Public |
| `/bible/<translation>/<book>/<chapter>` | The same in any other translation. For the default one (`/bible/web/john/3`) it redirects to the short address |
| `/bible/collections` | Verses by theme. Public |
| `/bible/<book>` | Chapters of a book |
| `/bible/books`, `/bible/old-testament`, `/bible/new-testament` | The 66 books, in order and grouped |
| `/bible/search` | Search by word, phrase, reference or book name |
| `/bible/translations` | Translations with license, source and credit line |
| `/bible/bookmarks`, `/bible/highlights`, `/bible/notes`, `/bible/history`, `/bible/progress` | Your own study data (sign-in required, private to you) |
| `/grow` | Grow in Faith: latest devotionals and articles, featured reading plans, and the planned studies, journeys and courses |
| `/reading-plans` | Bible reading plans: featured, popular, search, categories, and plans for every kind of reader |
| `/reading-plans/category/[slug]` | Plans in one of 15 categories, with search |
| `/reading-plans/[slug]` | One plan: description, audience, books, objectives, your progress and the whole schedule |
| `/reading-plans/[slug]/day/[day]` | One day: passages with links to the reader, questions, reflection, mark as completed |
| `/reading-plans/my-plans` | Active, completed and saved plans, figures, calendar, history and reminder settings |
| `/devotionals`, `/articles` | Landing pages: today’s devotional, featured, latest, popular, categories, browse all |
| `/devotionals/[slug]`, `/articles/[slug]` | Reading pages with text size, progress, saving, notes, copying and sharing |
| `/devotionals/category/[slug]`, `/articles/category/[slug]` | Everything in one category |
| `/authors/[slug]` | Author profile with their devotionals and articles |
| `/search` | Search of devotionals, articles and authors, filtered by type and category |
| `/churches` | Planned church and ministry network (no organizations have joined) |
| `/about` | What One in Christ is, why, who it is for, what makes it different, long-term vision |
| `/mission` | Mission statement and the Connect, Grow, Reach and Serve pillars |
| `/statement-of-faith` | Ten-article draft for theological review |
| `/contact` | Contact form in a non-sending preview state |
| `/privacy`, `/terms` | Draft legal pages for legal review (updated for accounts) |
| `/register`, `/login` | Create an account (with Terms and Privacy consent); log in with optional “Keep me signed in” |
| `/verify-email` | Verification instructions, resend, verified and invalid/expired-link states |
| `/forgot-password`, `/reset-password` | Request a reset link (generic response); choose a new password |
| `/onboarding` | Four steps: Welcome, Profile (photo, name, username, bio), optional Interests, Finish |
| `/dashboard` | Welcome, profile completion, quick links, account info, clearly labelled upcoming features |
| `/profile` | Your own profile as others may see it |
| `/settings/account` | Personal information (first and last name, time zone, preferred language), profile picture, email change (verified by Supabase), account created date and status, account deletion |
| `/settings` and `/settings/profile`, `privacy`, `safety`, `language`, `notifications`, `security` | Public profile, privacy, safety, language, notifications, password change and sign out everywhere |
| `/u/<username>` | Old Phase 3 profile address; permanently redirects to `/profile/<username>` |
| `/auth/confirm` | Route handler for links in authentication emails |

Account and private community pages (create, bookmarks, following, notifications, moderation, editing) are `noindex` and disallowed in `robots.txt`. A member profile is indexable only if its owner chose **Public** and **Let people find my profile**.

### Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build (public pages are prerendered; account pages prerender a shell and stream the signed-in content) |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint (Next.js core-web-vitals and TypeScript rules) |
| `npm run typecheck` | Generate route types, then run `tsc --noEmit` |
| `npm test` | All tests (unit tests and database policy tests) |
| `npm run test:db` | Only the database, Row Level Security and Storage policy tests |
| `npm run check:links -- http://localhost:3000` | Crawl a running site and verify every internal link and `#anchor` |

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | In production | The site's public base URL, with no trailing slash. It is used for canonical URLs, Open Graph tags, `sitemap.xml`, `robots.txt` and the links in authentication emails. It defaults to `http://localhost:3000`. **No official domain has been chosen yet.** |
| `NEXT_PUBLIC_SUPABASE_URL` | For accounts | Supabase project URL. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | For accounts | Supabase publishable key (`sb_publishable_…`). It is public by design; Row Level Security protects the data. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Alternative | The legacy anon key, read only if the publishable key is not set. |
| `SUPABASE_SECRET_KEY` | For account deletion | Supabase secret (service-role) key. **Server only**: it is read only in `src/lib/supabase/admin.ts` (marked `server-only`) and used only to delete an account after re-authentication. Never prefix it with `NEXT_PUBLIC_`. Without it, deletion shows an “unavailable” message. |

| `DAILY_VERSE_TIMEZONE` | No | IANA time zone, such as `Europe/Stockholm`, in which the verse of the day changes at midnight. Default: `UTC`. |

`.env.example` lists the names only. Never commit `.env.local`.

## Project structure

```
src/
  app/
    [locale]/                 Root layout (html/body), all pages
      (auth)/                 login, register, verify-email, forgot-password, reset-password
      (account)/              onboarding, dashboard, profile, settings/* (signed in only)
      u/[username]/           Member profiles (visibility enforced in the database)
      page.tsx                Home
      discover-jesus/         Introductory Gospel guide
      bible/(library)/        Bible home, books, search, translations, personal study pages
      bible/[...passage]/     Book and chapter pages (the reader)
      community/              Social network
      grow/  churches/        Planned-feature preview pages
      reading-plans/          Plans, their days, categories and the reader’s own plans
      about/  mission/  statement-of-faith/  contact/
      privacy/  terms/        Draft legal pages
      opengraph-image.tsx     Generated social sharing card
      not-found.tsx, [...rest]/  Localized 404
    auth/confirm/route.ts     Verifies links from authentication emails
    sitemap.ts  robots.ts  manifest.ts  icon.svg  globals.css
  components/
    brand/      Logo and symbol
    layout/     Header, footer, mobile nav, language switcher, About dropdown
    home/       Homepage sections, one file each
    discover/   Discover Jesus page sections
    preview/    Preview-page blocks: planned-feature grid, intro split, value list,
                discipleship journey and church profile mockups
    content/    Devotionals and articles: cards, reading tools, notes, landing pages
    plans/      Reading plans: cards, schedule, daily reading, progress, calendar, reminders
    bible/      Reader, verse menu, reading settings, notes, lists, verse of the day
    contact/    Contact form (client-side validation)
    auth/       Auth page shell and forms
    account/    Profile, avatar uploader, onboarding, settings forms, dashboard pieces
    forms/      Shared form parts: field, password input and checklist, switch, alerts
    shared/     Reusable building blocks: Section, SectionHeading, PageHero, Photo,
                ScriptureQuote, ButtonLink, Notice, StatusBadge, References, CtaBand, ...
    ui/         shadcn/ui primitives
  i18n/         Locale registry, routing, navigation helpers, request config
  messages/     en.json: all user-facing copy
  lib/          Site config, routes, metadata builder, image registry, content maps
    supabase/   Server, proxy and admin clients; env; hand-written database types
    auth/       Session helpers (getSessionUser, requireAccount), auth Server Actions,
                safe redirects, rate limiting, error mapping
    account/    Profile, privacy, avatar, password and deletion Server Actions
    validation/ Zod schemas shared by client and server; country list
    bible/      Canon, versification, references, translation registry, text provider,
                search, verse of the day, study queries and Server Actions
    content/    Models, repository (the only data access), references, device storage
    plans/      Models, repository, passages, schedules, progress calculations, group types
  content/      Sample devotionals, articles, categories, authors and reading plans
  types/        next-intl type augmentation (typed message keys)
  proxy.ts      Locale routing, Supabase session refresh, protected-route redirects
data/bible/     Bible text, one folder per translation (read-only, made by the import script)
supabase/
  migrations/   SQL migrations: tables, functions, RLS policies, avatars bucket
  templates/    Email templates (confirmation, recovery, email change)
  tests/        Minimal Supabase stub used by the policy tests
  config.toml   Local Supabase CLI configuration
tests/
  db/           Row Level Security, role and Storage policy tests (PGlite)
  unit/         Redirect safety, validation schemas, image checks, error mapping
scripts/check-links.mjs  scripts/import-bible.mjs
```

## Internationalization

- Every piece of user-facing text is in `src/messages/en.json`. Components get their copy from translations, and the TypeScript build checks message keys.
- Locales are registered in `src/i18n/config.ts`. English (`en`), Albanian (`sq`) and Swedish (`sv`) are enabled. `de`, `es`, `fr` and `pt` are registered as planned and appear as "Coming soon" in the language selector.
- URLs use `localePrefix: "as-needed"`: English lives at `/about`, Albanian at `/sq/about` and Swedish at `/sv/about`.
- **To add a language:** create a *complete, reviewed* `src/messages/<code>.json` (the same keys as `en.json`), name the Bible translation it quotes in `src/lib/scripture-quotes.ts`, then set `enabled: true` for it in `src/i18n/config.ts`. Routing, the selector, `hreflang` alternates and the sitemap update automatically. Scripture texts in the `Scripture` namespace must come from a properly licensed translation in that language.
- Dates use locale-aware formatting (`useFormatter`). Layouts use flexible widths so longer translations have room.

## Content integrity

- **Scripture:** every displayed quotation is from the **World English Bible (WEB, public domain)**, except the short verses on Swedish pages, which are from the Swedish 1917 translation (public domain). Each shows its reference and the translation, and a unit test compares each one with the bundled WEB text. Other passages are *cited by reference only*. Verse texts are in `messages/en.json → Scripture`.
- **Photography:** free photos from Unsplash under the Unsplash License, served from Unsplash's CDN. Photographers are credited at `/about#photo-credits`. The registry is `src/lib/images.ts`. To self-host, put files in `public/images/` and change the `src` values.
- **No fabricated content:** there are no testimonials, partners, endorsements, social accounts, contact addresses or user posts. Every product mockup (journey, church profile) is labelled “Design preview” with a caption, and every planned feature carries a “Planned” label. The church profile mockup uses placeholder text only.
- **Drafts:** the Statement of Faith is marked as a draft that qualified theological leaders must review. Privacy and Terms are marked as drafts that must be **legally reviewed before launch**.

## Devotionals and articles

**Models** are in `src/lib/content/types.ts`: `Devotional`, `Article`, `Category`, `Author`, `ScriptureReference` and `ContentImage`. They hold plain data only, so they can be stored as table rows with JSON columns.

**Sample content** is in `src/content/`. Every piece and author has `status: "demo"`. Samples carry a visible label and a notice, are `noindex` and are left out of the sitemap. The authors are fictional, have no photo and claim no qualifications. Before launch, replace them with reviewed pieces by real authors (with their consent) and set `status: "published"`.

**Scripture** is written as a reference only: `quote("JHN.3.16")` for a quoted passage, or `[[JHN.3.16]]` inside a sentence for a link. The words are read from the bundled Bible text when the page is rendered. An impossible reference stops the build, and a test rejects quotation marks in sample prose.

**Moving to Supabase.** Pages only use `src/lib/content/repository.ts`. To load content from the database, rewrite its functions as queries and keep their results:

- Tables for pieces, categories, authors and the piece–category links, with Row Level Security that lets visitors read only `published` rows and editors write. An administration area can then manage the same fields.
- `isMissingContent` runs in the proxy for a real 404 status, so it needs a quick lookup there (for example a cached list of slugs).
- `browseContent` can use Postgres full-text search. `getPopular` follows the editors’ `popularRank`; the page says so, because no reading figures are collected.
- Covers point to the photo registry. Uploaded covers need a Storage bucket and an entry in `next.config.ts`.

**Personal features.** Saved pieces, notes and text size are kept in `localStorage` through `src/components/content/reading-store.ts`, for visitors and members alike, and the interface says that they are on this device only. To keep them in accounts, replace its reads and writes with Server Actions and private tables, as the Bible section does.

## Bible reading plans

**Models** are in `src/lib/plans/types.ts`. A `ReadingPlan` has its texts, cover, experience, difficulty, categories and `days`. A `ReadingDay` has a number, an optional title, `passages` (book, first and last chapter, optional verses) and optional questions. Duration, reading time, coverage and the list of books are calculated from the days, never typed by hand.

**Schedules** are in `src/content/plans/`. Plans on selected passages list them by hand with `schedule()`. Plans through whole books use `spread()`, which divides the chapters over the days so that each day has about the same number of verses. A passage that does not exist stops the build. Tests check every schedule against the bundled Bible text, and that a plan for the whole Bible or a Testament has every chapter once.

**Demonstration content.** All 16 plans have `status: "demo"`: labelled, `noindex` and left out of the sitemap. After an editorial review, set `status: "published"`.

**Progress** is calculated in `src/lib/plans/progress.ts` from the days the reader marked as completed and the date of each:

- Percent = completed ÷ total days, with one decimal (24 of 90 is 26.7%). It shows 100% only when every day is done.
- The current day is the first day that is not completed, whatever the date, so nobody falls behind.
- The streak counts calendar days in a row with a completed reading, up to today or yesterday, so it does not break before today is over. Dates are those of the reader’s own time zone.

**Moving to Supabase.** Two files change:

- `src/lib/plans/repository.ts` reads the plans. Rewrite its functions as queries. `isMissingPlan` runs in the proxy and needs a quick lookup there.
- `src/components/plans/plan-store.ts` keeps the reader’s data (`PlanDevice`) in `localStorage`. Replace its reads and writes with Server Actions and private tables: one row per plan started (member, plan, start date), one per completed day (member, plan, day, date), and tables for saved plans, reflections and reminder settings. Then add `/reading-plans/my-plans` to the protected paths.

**Reminders** are settings only, and the page says that nothing is sent. Sending needs a scheduled job that reads the time, days and time zone, and an email or push service. **Reading together** is prepared as types in `src/lib/plans/groups.ts` and shown as planned.

## SEO

Each page has its own title and description, a canonical URL, `hreflang` alternates (including `x-default`), Open Graph and Twitter cards with a generated 1200×630 image, plus `sitemap.xml`, `robots.txt`, a web manifest and an SVG favicon. Headings follow a single-`h1` hierarchy, and every content image has descriptive alt text (also translatable, under `Images`).

## Accessibility

There is a skip link and semantic landmarks. Keyboard-accessible dropdowns and the mobile dialog come from Base UI. Focus styles are visible, the current page is marked with `aria-current`, and the decorative product preview is hidden from assistive technology with a visible caption. The contact form's labels, errors and live region are linked with ARIA, and focus moves to the first invalid field. Animations respect `prefers-reduced-motion`.

## Accounts and authentication

**Flow.** Registration creates the Supabase Auth user. A database trigger (`handle_new_user`) then creates the profile, the settings row and the `member` role in the same transaction. Supabase sends a verification email whose link goes to `/auth/confirm`, which verifies the token and continues to onboarding. Sign-in is refused until the email is verified; the app never marks an email as verified itself. Registering an address that already has an account gives the same response as a new registration, so the form cannot be used to find out who has an account. The forgot-password and resend forms always give the same generic answer.

**Sessions.** Sessions live in HTTP-only cookies managed by `@supabase/ssr`. `src/proxy.ts` refreshes them and redirects signed-out visitors away from `/dashboard`, `/profile`, `/settings` and `/onboarding` (to `/login?next=…`, where `next` is checked by `safeNextPath` so it cannot point to another site). The proxy is only a convenience: every page and Server Action checks the session again with `requireUser` or `requireAccount` (`src/lib/auth/session.ts`), which use `supabase.auth.getClaims()` to verify the token. Without “Keep me signed in”, the auth cookies are browser-session cookies.

**Passwords.** At least 10 characters (at most 72), with a letter and a number. Changing the password requires the current one and signs out every other device. Password reset signs out every session. “Sign out everywhere” is under Settings → Security.

## Supabase setup

1. **Create a project** at supabase.com. Put its URL and publishable key in `.env.local` (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`), and the secret key in `SUPABASE_SECRET_KEY` (server environment only).
2. **Apply the migrations** in `supabase/migrations`, in order: `supabase link --project-ref <ref>` then `supabase db push`, or run them in the SQL editor. They create the tables, functions, policies and the `avatars` bucket.
3. **Authentication → Providers → Email:** keep Email enabled and **Confirm email ON**. Turn on **Secure email change** and **Secure password change**. Set the minimum password length to **10** with **letters and digits** required. Optionally enable leaked-password protection (paid plans).
4. **Authentication → URL Configuration:** set **Site URL** to `NEXT_PUBLIC_SITE_URL` and add `<site>/auth/confirm` (and `http://localhost:3000/auth/confirm` for development) to **Redirect URLs**.
5. **Authentication → Email Templates:** use the templates in `supabase/templates` for *Confirm signup*, *Reset password* and *Change email address*. They link to `{{ .SiteURL }}/auth/confirm?token_hash=…&type=…`, which works across devices and browsers. The default templates (PKCE `?code=` links) also work, but only in the browser that started the flow.
6. **Authentication → SMTP:** configure a custom SMTP provider before launch. Supabase’s built-in sender is heavily rate-limited and meant for testing only.
7. **Rate limits:** review Authentication → Rate Limits (emails, sign-ins, verifications). These are the main protection for the auth endpoints.

For local development with Docker, `supabase start` uses `supabase/config.toml` (the same settings) and applies the migrations.

**First administrator.** Nobody can give themselves a role, so bootstrap the first `super_admin` from the SQL editor (which runs as the database owner), after that person has registered and verified their email:

```sql
insert into public.user_roles (user_id, role)
select id, 'super_admin' from auth.users where email = 'person@example.org';
```

After that, roles are changed with `public.set_user_role(target, role, grant)` by staff, following the hierarchy below. There is no screen for managing roles yet. Give someone the `moderator` role to let them use `/admin/moderation`.

**Phase 9 migration.** `20261221000100_profile_identity.sql` adds `first_name`, `last_name`, `timezone` and `account_status` to `profiles`, splits existing full names into first and last name, and replaces `handle_new_user` so sign-up stores the names and the browser's time zone (unknown zones become UTC; roles and status are never read from sign-up data). Users may update only their names and time zone; `full_name` follows automatically.

**Password resets** only work right after following a recovery link: `/auth/confirm` sets a 15-minute, httpOnly `oic_recovery` cookie bound to the user, and both `/reset-password` and its Server Action require it. An ordinary signed-in session changes its password in Settings → Security, with the current password.

**Translations.** `src/messages/sq.json` and `sv.json` cover the whole interface in Albanian and Swedish, and a test keeps their keys and arguments identical to English. They have **not been reviewed by native speakers yet**; the faith statement and the legal drafts need it most. Articles, devotionals, reading plans and the Bible text itself are in English only, and translated pages say so. Swedish pages quote short verses from the public-domain 1917 translation; Albanian pages quote the English WEB until a cleared Albanian translation is found.

**Community migrations.** `20261214000100_social.sql` creates the community tables, functions and policies, and `20261214000200_post_media_storage.sql` creates the private `post-media` bucket. The first one enables the `pg_trgm` extension (in the `extensions` schema, as on Supabase) for people search.

## Database

| Table | Contents | Access (Row Level Security) |
| --- | --- | --- |
| `profiles` | id (= auth user), first_name, last_name, full_name (derived from them by a trigger, not writable by users), timezone (IANA, checked against the database's zone list), account_status (`active` / `suspended` / `deactivated`, never writable by users), username (unique, 3–30 `a-z 0-9 _`, reserved names blocked), avatar_path, bio (≤ 280), country (ISO code), city, consent and onboarding timestamps | Owner reads and updates only the editable columns; staff can read. Others see profiles only through `get_public_profile` |
| `user_settings` | profile_visibility (`public` / `members` / `private`, default `members`), show_bio, show_country, discoverable (default off), email and in-app notification preferences, preferred_language, interests | Owner only |
| `user_roles` | user_id, role, granted_by | Owner and staff can read; **no one can write directly**, only through `set_user_role` |
| `notifications` | user_id, type, actor, post, comment, moderation action, title, body, internal link, is_read, read_at | Owner reads, marks read and deletes; created **only by database triggers**, never by users (see below) |

### Community tables (Phase 4)

| Table | Contents | Access |
| --- | --- | --- |
| `posts` | author, type (text, image, bible_verse, testimony), content (≤ 3,000), verse reference, category (10), visibility (`public` / `followers` / `private`), status (`published` / `pending_review` / `hidden` / `removed`), like and comment counts, edited_at | Read through `post_visible_to`; authors insert and update only content, category, visibility and verse reference; status is changed only by moderation |
| `post_media` | post, storage path, alt text, size, position (≤ 4 per post) | Visible with the post; written by the post’s author |
| `comments` | post, author, parent (one reply level), content (≤ 1,000), status, reply count | Visible with the post; authors edit and delete their own |
| `likes`, `bookmarks` | user and post (unique pair) | Likes are counted publicly; **bookmarks are readable only by their owner** |
| `follows` | follower and followed (unique, no self-follow) | Visible when both profiles are |
| `hashtags`, `post_hashtags` | Normalized tags, kept in sync with post text by a trigger (≤ 10 per post) | Read-only for users |
| `blocks`, `mutes` | Who blocked or muted whom | Owner only; the blocked or muted member is never told |
| `reports` | reporter, target (post, comment or profile), reason (8), details, status, resolution | Reporters see their own reports; staff see the queue **without** the reporter’s identity being shown to the reported member |
| `moderation_actions` | moderator, target, action, reason, restriction end, linked report | Append-only audit trail: no one can edit or delete it |
| `moderation_appeals` | action, member, message, status, reviewer, note (one appeal per action) | The member and staff |

**Visibility.** One function, `post_visible_to`, decides who sees a post, and every query uses it: authors always see their own posts; hidden or removed posts are visible only to their author; `private` posts only to the author; otherwise the author’s profile must be visible to the viewer (profile privacy), neither may have blocked the other, and `followers` posts also need the viewer to follow the author. Visitors without an account see only `public` posts by authors with `public` profiles. Comments, photos, likes and hashtags inherit the post’s visibility.

**Reads** go through `security definer` functions with a fixed `search_path` (`get_feed`, `get_comments`, `get_profile_card`, `get_follow_list`, `search_profiles`, `suggest_profiles`, `search_hashtags`, `popular_hashtags`, `get_notifications`, `get_safety_lists`, `get_my_moderation_actions`). They apply the visibility rules above, leave out muted members from feeds, and never return emails or bookmarks of other people.

**Triggers** keep counters correct (likes, comments, replies, followers, following, posts), sync hashtags, set `edited_at`, and enforce limits in the database: 10 posts per 10 minutes, no identical post within an hour, 30 comments per 10 minutes, follow and report rate limits (20 reports a day), one open report per reporter and target, no reporting your own content, one reply level, at most 4 photos.

**Notifications** are created by triggers for likes, new followers, comments, replies and moderation decisions. A notification is never sent to yourself, to someone who has turned in-app notifications off, or between members who have blocked or muted each other. Likes and follows cannot create duplicates (unique indexes), so liking, unliking and liking again sends one notification. Users can only read, mark read and delete their own notifications; they cannot create one or change whose it is. The existing Phase 3 `notifications` table is reused; no second table was added.

**Moderation.** `moderate_content` and `review_appeal` check the caller’s role in the database, never a value sent by the browser. Moderators can dismiss reports and hide, remove or restore posts and comments; only administrators can restrict an account (no posting or commenting until a date) or lift a restriction. Every action except dismissing needs a reason, is written to `moderation_actions`, resolves the related reports and notifies the member with the reason. Staff cannot act on their own content, and acting on another staff member’s content needs a super_admin. Members can appeal each decision once from **Settings → Safety**. The appeal must be reviewed by a different moderator, or by an administrator. Reversing a decision restores the content or lifts the restriction.

**Post photos.** The private `post-media` bucket accepts JPEG, PNG and WebP up to 5 MB, stored as `<user id>/<post id>/<random>.{webp,jpg,png}`. The browser resizes photos to at most 1,600 px and re-encodes them, which removes location (EXIF) data. The server checks the count, size and the file’s actual first bytes before uploading. If any upload fails, the post and the uploaded files are deleted. The app shows photos through signed URLs that expire after an hour, and Storage policies allow reading a photo only to people who may see its post (and to staff).

Email addresses stay in `auth.users`, which the API cannot read; they are never copied into these tables or shown on profiles. Columns are protected twice: RLS chooses the rows, and column-level grants mean a user cannot change their own `id`, timestamps, consent records or role, even on their own row. Database checks repeat the app’s validation (lengths, username format, country codes, supported languages and interests, internal notification links).

**Functions** (`security definer`, fixed `search_path`): `handle_new_user` (sign-up trigger; ignores any role in the sign-up data), `get_public_profile` (returns a profile only if the viewer may see it, and hides bio and location if the owner chose to), `username_available`, `set_user_role`, `current_user_has_role`, `current_user_is_staff`.

**Roles.** `member`, `church_leader`, `ministry`, `moderator`, `admin`, `super_admin`. Every account gets `member`, which cannot be removed. In `set_user_role`, no one can change their own roles; admins can grant or remove church_leader, ministry and moderator; only super_admins can grant or remove admin and super_admin, or change an administrator’s roles. These rules live in the database, so hiding a button is never what protects them.

**Storage.** The public `avatars` bucket accepts JPEG, PNG and WebP up to 2 MB. Storage policies let a user write only `<their id>/<random name>.{jpg,png,webp}`. The browser crops and resizes photos to 512 × 512 WebP. The server then checks the size, the declared type and the file’s actual first bytes (SVG and anything else are rejected), stores it under a random name and deletes the old photo. Photo URLs are hard to guess, and the app gives them out only to viewers allowed to see the profile. Anyone who already has the URL can still open it while the photo exists.

## Bible

### Translations and licensing

| Translation | Language | Status | Source |
| --- | --- | --- | --- |
| World English Bible (WEB) | English | Public domain; active | [ebible.org/web](https://ebible.org/web/) |

The publisher, eBible.org, dedicates the WEB text to the public domain. “World English Bible” is its trademark and may only be used for faithful copies, so **the text must not be edited**. The credit line appears in the reader, search results, the verse of the day, shared verses and posts.

Other translations are deliberately not offered. The King James Version, for example, is public domain in most countries but is covered by Crown letters patent in the United Kingdom, and modern translations (NIV, ESV, NKJV and so on) need a written license. Members may type any translation name in a post; the site only links and credits the ones it has.

**To add a translation:**

1. Get the license in writing (or confirm that the text is in the public domain wherever the site is offered) and keep a copy.
2. Import the text: `node scripts/import-bible.mjs <folder with USFM files> <id>` writes `data/bible/<id>`. The importer stops at any markup it does not know, so nothing is lost silently. A licensed API can be used instead by adding a provider in `src/lib/bible/provider.ts`.
3. If it numbers verses differently, describe the differences in `src/lib/bible/versification.ts`.
4. Add it to `src/lib/bible/translations.ts` with its owner, license, credit line, regions and what the license allows (search snippets, copying, sharing), and to `bible_translations` in a new migration. Only set `status: "active"` and `is_active` once the license is confirmed: uncleared translations are never shown, searched or saved.

The interface language and the Bible translation are separate settings.

### How it works

- **Text.** Scripture is read from `data/bible/<translation>` on the server (about 5 MB of JSON, deployed with the app through `outputFileTracingIncludes`). There is no `bible_verses` table: the text never changes, so files are faster, need no database for public reading, and keep public Scripture apart from private data. The browser only ever receives the chapter it is showing. Chapter pages are rendered on their first visit and then served from the cache.
- **Canon.** `src/lib/bible/canon.ts` lists the 66 books with the verse count of every chapter, generated from the USFM source files and compared with a second edition (the KJV, for structure only). Tests compare it with the bundled text and the database.
- **References.** Saved items use book code, chapter and verse in one reference numbering, independent of translation. The WEB differs in one place: it prints the closing doxology of Romans at 14:24–26 instead of 16:25–27, and the app converts both ways. The WEB leaves Luke 17:36 and Acts 8:37, 15:34 and 24:7 out of its main text; the reader says so.
- **Search.** An in-memory index is built on the first search in each server process. It matches whole words and word beginnings (`love` finds “loved”), all words in any order, or an exact phrase in quotation marks; references and book names are recognised. It is plain text matching, with no synonyms or AI. Results come 20 to a page.
- **Verse of the day.** `src/lib/bible/daily-verses.ts` lists 144 passages. The date in `DAILY_VERSE_TIMEZONE` picks one, so everyone sees the same verse. The words always come from the translation itself; if a passage is unavailable the next one is used.
- **History and progress.** Opening a chapter is recorded as *opened* and nothing more. *Read* and *completed* are only ever set by the member, and can be undone. There are no rankings or streaks.
- **Curated content.** `src/lib/bible/curated.ts` lists the popular books and passages, the featured passages and the collections. They are editorial choices, not usage statistics, and hold references only: the words come from the translation.
- **On this device.** Favourite books, and recent chapters for visitors who are not logged in, are kept in the browser (`oic-bible-library`) and never sent to the server. `src/lib/bible/device.ts` defines the shape and is the place to start when favourites move into accounts.
- **Planned languages.** Albanian and Swedish are listed as not available yet in the translation selector (`plannedTranslationLanguages`). Add a cleared translation as described above and remove the language there.
- **Reading settings** (text size, line spacing, width, theme, translation) are kept in the browser, and in the account for signed-in members.
- **Sharing.** A verse can be copied, shared or put into a new community post, always with its reference, translation and credit. The post form is only filled in; nothing is published until the member posts it. Notes, highlights, bookmarks and history have no sharing feature at all.

### Bible tables

Migration: `20261218000100_bible.sql`.

| Table | Contents | Access (Row Level Security) |
| --- | --- | --- |
| `bible_translations` | Name, license, credit line, source, regions, `is_active` | Everyone can read active ones; nobody can write |
| `bible_books` | The 66 books, order, testament, verse counts | Everyone can read; nobody can write |
| `user_bible_preferences` | Reading settings | **Owner only** |
| `user_bible_bookmarks` | Verse, optional label (≤ 80) | **Owner only** |
| `user_bible_highlights` | Verse, one of five colours | **Owner only** |
| `user_bible_notes` | Verse or chapter, title (≤ 120), text (≤ 10,000) | **Owner only** |
| `user_bible_reading_history` | Chapters opened and when | **Owner only** |
| `user_bible_reading_progress` | Chapters marked read or completed | **Owner only** |

“Owner only” has no exception: moderators and administrators cannot read these tables through the app’s API either. (The database owner and the secret key bypass RLS, as everywhere in Supabase.) Each table has separate read, create, update and delete policies that compare `user_id` with `auth.uid()`, and saving needs an active translation. Triggers refuse references that do not exist and set all times. `bible_reading_summary`, `bible_saved_counts` and `search_bible_notes` are `security invoker` functions, so the same policies apply inside them.

## Security notes

- The secret key is used only in `src/lib/supabase/admin.ts` (`server-only`) for account deletion. The build was checked to make sure it never reaches the browser bundles.
- Every write is a Server Action that validates input with Zod and checks the session; the database checks again with RLS, grants and constraints.
- Redirects after sign-in accept only same-site paths.
- Error messages are generic and come from translation keys; raw Supabase errors, passwords, tokens and emails are never logged or shown.
- Sensitive actions (password change, account deletion, profile photo upload, username checks) have an extra per-IP limit in `src/lib/auth/rate-limit.ts`. **It is in-memory and per server instance**, so on serverless or multi-instance hosting treat it as best effort and rely on Supabase’s rate limits, or back it with a shared store such as Redis.
- Account deletion needs the password (re-authentication) and typing `DELETE`. It removes the profile photo and post photo files, then deletes the auth user; the profile, settings, roles, notifications, posts, comments, likes, follows, bookmarks, blocks, mutes and all Bible study data are deleted with it (`on delete cascade`). Reports and moderation actions involving the account are kept for the audit trail, with the link to the account removed.
- Community actions (posting, liking, commenting, following, reporting and so on) are Server Actions that require a signed-in member, validate with Zod and add a short in-memory burst limit. The database then enforces ownership, visibility and rate limits again, so calling Supabase directly with a member’s token cannot like as someone else, comment as someone else, edit or delete others’ content, read others’ bookmarks, see private posts, give themselves a role or change who a notification belongs to. `tests/db/social.test.ts` checks each of these.
- Member-written text is rendered as plain text: only `#hashtags` and `http(s)` links become links, and external links get `rel="nofollow ugc noopener noreferrer"`. No HTML or Markdown from users is interpreted.
- Server Actions accept bodies up to 13 MB (`next.config.ts`) so a post can carry four photos.

## Data retention

Deleting an account permanently removes the account, profile, settings, roles, notifications, profile photos, and all community content (posts, photos, comments, likes, follows, bookmarks, blocks and mutes) from the live database and storage. Some data is kept as the deletion page and Privacy Policy explain: Supabase’s database backups (kept for the backup window of the project’s plan, then overwritten), security and authentication logs kept by the hosting providers for a limited period, and anything the law requires. Update these statements, and the Privacy Policy, once the legal entity, hosting plan and backup policy are final.

## Testing

`npm test` runs:

- **Database policy tests** (`tests/db`). They apply the real migrations to Postgres running in-process (PGlite), with a small stub of Supabase’s `auth` and `storage` schemas and roles (`supabase/tests/supabase-stub.sql`). `tests/db/bible.test.ts` covers the Bible tables: every private table against other members, administrators and visitors; forged owners; invalid references; completion times; note search; and that the seeded books and translations equal the app’s. They act as anonymous, signed-in and staff users and check that RLS, column grants, the sign-up trigger, role rules, profile visibility, Storage policies and cascade deletion behave as intended, including that forbidden actions fail. `tests/db/social.test.ts` covers the community: post visibility for visitors, members, followers and blocked members; likes, comments and replies; follows; private bookmarks; hashtags and search; notification rules; blocking and muting; reports, moderation, audit records, restrictions and appeals; rate limits; post-photo Storage policies; and attempts to act as another user or grant yourself a role.
- **Unit tests** (`tests/unit`): safe redirects, route protection, every validation schema (and that the reserved usernames, languages and interests match the database), image type detection and auth error mapping. `tests/unit/social.test.ts` checks that community categories, visibilities, report reasons, moderation actions and length limits match the database, plus post, comment and report validation and the safe text tokenizer. `tests/unit/bible-pages.test.ts` checks the address of every chapter, the curated passages, search suggestions and what the browser remembers. `tests/unit/bible.test.ts` checks the 66 books and every chapter and verse of the bundled text, reference parsing, verse numbering, search, the verse of the day, the translation registry, and that every Scripture quotation on the site matches the WEB text.

Not covered by automated tests: flows that need a live Supabase project (sending and following real emails, sign-in, cookies across requests, real Storage uploads and account deletion) and the signed-in community screens in a browser (posting with photos, liking, commenting, notifications, moderation). Test these against a staging project before launch.

## Deployment

The app is a standard Next.js app and deploys to Vercel or any Node.js host with no extra configuration:

1. Set `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_SECRET_KEY` (server-side only), and complete [Supabase setup](#supabase-setup) for the production domain.
2. `npm ci && npm run build && npm start` (or connect the repository to Vercel).
3. Allow outbound HTTPS to `images.unsplash.com` and the Supabase project, which the image optimizer and server need, or self-host the photos.

**Render.** `render.yaml` is a Render Blueprint for a Node web service (`npm ci && npm run build`, then `npm start`). In the Render dashboard choose **New → Blueprint**, select the GitHub repository and fill in the environment variables it asks for. Set `NEXT_PUBLIC_SITE_URL` to the service address (for example `https://oneinchrist.onrender.com`). Without Supabase variables the public site works, and account and community pages say they are not connected yet. After adding a custom domain, update `NEXT_PUBLIC_SITE_URL` and the Supabase redirect URLs, then redeploy.

## Not yet implemented (by design, up to Phase 8)

- Messaging, groups, video, prayer requests and live streams.
- Email notifications. Notifications are in-app only; the email preferences are saved for later.
- Real-time updates. Feeds, counts and notifications refresh when the page loads or the member acts.
- Automatic content filtering and the `pending_review` queue. The status exists in the database, but nothing puts posts into it yet; moderation is report-driven.
- An administration screen for roles. Use `set_user_role` or SQL (see [Supabase setup](#supabase-setup)).
- Changing the account email address from the app. The confirmation route already handles email-change links.
- Social sign-in (Google, Apple), multi-factor authentication and data export.
- A member directory. People search in Explore finds members by name or username, never private profiles; the “discoverable” setting still controls only search-engine indexing.
- Submitting the contact form. The form validates input but states clearly that nothing is sent.
- Reading plans in the member’s account (they stay on the device), sending reading reminders, and reading a plan as a group.
- Studies, and the church and ministry network. The Grow and Churches pages describe them as planned.
- More Bible translations. Each needs a confirmed license (see [Translations and licensing](#translations-and-licensing)).
- Native-speaker review of the Albanian and Swedish text, and translations into the other planned languages.
- Official social media links: add them to `siteConfig.social` when the accounts exist.
- A final legal entity, privacy policy, terms and an adopted Statement of Faith.
