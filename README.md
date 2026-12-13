# One in Christ — Phase 4

**One Gospel. One Community. One Mission.**

The website for One in Christ, a Christian digital platform that helps people discover Jesus Christ, grow in faith, connect with other believers, and share the Gospel. Phases 1 and 2 built the public website and preview pages for planned features. **Phase 3 adds user accounts:** registration with email verification, sign-in, password reset, profiles with photos, privacy settings, onboarding, a personal dashboard, account settings and account deletion, backed by Supabase Auth, Postgres (with Row Level Security) and Storage. **Phase 4 adds the Christian social network:** a community feed, posts with photos and Bible verses, comments and replies, likes, follows, bookmarks, hashtags, search, notifications, blocking and muting, reporting, a moderation dashboard with an audit trail, and appeals. Groups, messaging, prayer requests, video and live streams are not part of Phase 4.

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
| `/bible` | Planned Bible reader (reading, search, plans, daily verses, study resources, future translations) |
| `/grow` | Planned devotionals, study plans, discipleship journeys, courses and resources |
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
| `/settings` and `/settings/profile`, `privacy`, `safety`, `language`, `notifications`, `security`, `account` | Account settings, including password change, sign out everywhere and account deletion |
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
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | For accounts | Supabase publishable (anon) key. It is public by design; Row Level Security protects the data. |
| `SUPABASE_SECRET_KEY` | For account deletion | Supabase secret (service-role) key. **Server only**: it is read only in `src/lib/supabase/admin.ts` (marked `server-only`) and used only to delete an account after re-authentication. Never prefix it with `NEXT_PUBLIC_`. Without it, deletion shows an “unavailable” message. |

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
      community/  bible/  grow/  churches/   Planned-feature preview pages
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
                Bible reader, discipleship journey and church profile mockups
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
  types/        next-intl type augmentation (typed message keys)
  proxy.ts      Locale routing, Supabase session refresh, protected-route redirects
supabase/
  migrations/   SQL migrations: tables, functions, RLS policies, avatars bucket
  templates/    Email templates (confirmation, recovery, email change)
  tests/        Minimal Supabase stub used by the policy tests
  config.toml   Local Supabase CLI configuration
tests/
  db/           Row Level Security, role and Storage policy tests (PGlite)
  unit/         Redirect safety, validation schemas, image checks, error mapping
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
- **No fabricated content:** there are no testimonials, partners, endorsements, social accounts, contact addresses or user posts. Every product mockup (community, Bible reader, journey, church profile) is labelled “Design preview” with a caption, and every planned feature carries a “Planned” label. The church profile mockup uses placeholder text only.
- **Drafts:** the Statement of Faith is marked as a draft that qualified theological leaders must review. Privacy and Terms are marked as drafts that must be **legally reviewed before launch**.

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

**Community migrations.** `20261214000100_social.sql` creates the community tables, functions and policies, and `20261214000200_post_media_storage.sql` creates the private `post-media` bucket. The first one enables the `pg_trgm` extension (in the `extensions` schema, as on Supabase) for people search.

## Database

| Table | Contents | Access (Row Level Security) |
| --- | --- | --- |
| `profiles` | id (= auth user), full_name, username (unique, 3–30 `a-z 0-9 _`, reserved names blocked), avatar_path, bio (≤ 280), country (ISO code), city, consent and onboarding timestamps | Owner reads and updates only the editable columns; staff can read. Others see profiles only through `get_public_profile` |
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

## Security notes

- The secret key is used only in `src/lib/supabase/admin.ts` (`server-only`) for account deletion. The build was checked to make sure it never reaches the browser bundles.
- Every write is a Server Action that validates input with Zod and checks the session; the database checks again with RLS, grants and constraints.
- Redirects after sign-in accept only same-site paths.
- Error messages are generic and come from translation keys; raw Supabase errors, passwords, tokens and emails are never logged or shown.
- Sensitive actions (password change, account deletion, profile photo upload, username checks) have an extra per-IP limit in `src/lib/auth/rate-limit.ts`. **It is in-memory and per server instance**, so on serverless or multi-instance hosting treat it as best effort and rely on Supabase’s rate limits, or back it with a shared store such as Redis.
- Account deletion needs the password (re-authentication) and typing `DELETE`. It removes the profile photo and post photo files, then deletes the auth user; the profile, settings, roles, notifications, posts, comments, likes, follows, bookmarks, blocks and mutes are deleted with it (`on delete cascade`). Reports and moderation actions involving the account are kept for the audit trail, with the link to the account removed.
- Community actions (posting, liking, commenting, following, reporting and so on) are Server Actions that require a signed-in member, validate with Zod and add a short in-memory burst limit. The database then enforces ownership, visibility and rate limits again, so calling Supabase directly with a member’s token cannot like as someone else, comment as someone else, edit or delete others’ content, read others’ bookmarks, see private posts, give themselves a role or change who a notification belongs to. `tests/db/social.test.ts` checks each of these.
- Member-written text is rendered as plain text: only `#hashtags` and `http(s)` links become links, and external links get `rel="nofollow ugc noopener noreferrer"`. No HTML or Markdown from users is interpreted.
- Server Actions accept bodies up to 13 MB (`next.config.ts`) so a post can carry four photos.

## Data retention

Deleting an account permanently removes the account, profile, settings, roles, notifications, profile photos, and all community content (posts, photos, comments, likes, follows, bookmarks, blocks and mutes) from the live database and storage. Some data is kept as the deletion page and Privacy Policy explain: Supabase’s database backups (kept for the backup window of the project’s plan, then overwritten), security and authentication logs kept by the hosting providers for a limited period, and anything the law requires. Update these statements, and the Privacy Policy, once the legal entity, hosting plan and backup policy are final.

## Testing

`npm test` runs:

- **Database policy tests** (`tests/db`). They apply the real migrations to Postgres running in-process (PGlite), with a small stub of Supabase’s `auth` and `storage` schemas and roles (`supabase/tests/supabase-stub.sql`). They act as anonymous, signed-in and staff users and check that RLS, column grants, the sign-up trigger, role rules, profile visibility, Storage policies and cascade deletion behave as intended, including that forbidden actions fail. `tests/db/social.test.ts` covers the community: post visibility for visitors, members, followers and blocked members; likes, comments and replies; follows; private bookmarks; hashtags and search; notification rules; blocking and muting; reports, moderation, audit records, restrictions and appeals; rate limits; post-photo Storage policies; and attempts to act as another user or grant yourself a role.
- **Unit tests** (`tests/unit`): safe redirects, route protection, every validation schema (and that the reserved usernames, languages and interests match the database), image type detection and auth error mapping. `tests/unit/social.test.ts` checks that community categories, visibilities, report reasons, moderation actions and length limits match the database, plus post, comment and report validation and the safe text tokenizer.

Not covered by automated tests: flows that need a live Supabase project (sending and following real emails, sign-in, cookies across requests, real Storage uploads and account deletion) and the signed-in community screens in a browser (posting with photos, liking, commenting, notifications, moderation). Test these against a staging project before launch.

## Deployment

The app is a standard Next.js app and deploys to Vercel or any Node.js host with no extra configuration:

1. Set `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_SECRET_KEY` (server-side only), and complete [Supabase setup](#supabase-setup) for the production domain.
2. `npm ci && npm run build && npm start` (or connect the repository to Vercel).
3. Allow outbound HTTPS to `images.unsplash.com` and the Supabase project, which the image optimizer and server need, or self-host the photos.

**Render.** `render.yaml` is a Render Blueprint for a Node web service (`npm ci && npm run build`, then `npm start`). In the Render dashboard choose **New → Blueprint**, select the GitHub repository and fill in the environment variables it asks for. Set `NEXT_PUBLIC_SITE_URL` to the service address (for example `https://oneinchrist.onrender.com`). Without Supabase variables the public site works, and account and community pages say they are not connected yet. After adding a custom domain, update `NEXT_PUBLIC_SITE_URL` and the Supabase redirect URLs, then redeploy.

## Not yet implemented (by design, up to Phase 4)

- Messaging, groups, video, prayer requests and live streams.
- Email notifications. Notifications are in-app only; the email preferences are saved for later.
- Real-time updates. Feeds, counts and notifications refresh when the page loads or the member acts.
- Automatic content filtering and the `pending_review` queue. The status exists in the database, but nothing puts posts into it yet; moderation is report-driven.
- An administration screen for roles. Use `set_user_role` or SQL (see [Supabase setup](#supabase-setup)).
- Changing the account email address from the app. The confirmation route already handles email-change links.
- Social sign-in (Google, Apple), multi-factor authentication and data export.
- A member directory. People search in Explore finds members by name or username, never private profiles; the “discoverable” setting still controls only search-engine indexing.
- Submitting the contact form. The form validates input but states clearly that nothing is sent.
- The Bible reader and search, devotionals, studies, and the church and ministry network. Each has a preview page that describes it as planned.
- Translations other than English. The preferred-language setting is saved for when they arrive.
- Official social media links: add them to `siteConfig.social` when the accounts exist.
- A final legal entity, privacy policy, terms and an adopted Statement of Faith.
