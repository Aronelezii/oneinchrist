# Architecture

## Rendering

Components run on the server unless they need state, effects or browser events. `cacheComponents` is on, so every page is prerendered and later phases can stream personal content into it with `<Suspense>`.

Client components are limited to: the Base UI wrappers in `components/ui`, `MenuDrawer`, `NavLink`, `ContactForm`, `error.tsx` and the overlay examples on the design system page. `MenuDrawer` receives its links as children rendered on the server.

## Routing

All pages live under `app/[locale]`. Each area has its own layout:

| Area | Folder | Layout |
|---|---|---|
| Website | `(public)` | `PublicHeader`, `PublicFooter` |
| Sign-in | `(auth)` | Brand panel beside the content |
| Members | `(platform)` | `AppShell` |
| Community | `(social)/community` | `CommunityLayout`, which fills in `AppShell` |
| Messages, open conversations | `(social)/(communication)/(inbox)` | `InboxFrame`: the inbox beside the conversation |
| Other message pages, connections | `(social)/(communication)/(pages)` | `PageFrame` |
| Administration | `admin` | `AppShell` with the dark tone |

- `admin` is a real folder, not a group, so its addresses start with `/admin`.
- The website home page is `/`. The member home is `/home`.
- Unknown addresses reach `(public)/[...rest]`, which shows the translated not-found page with status 404.
- Addresses are written once, in `config/routes.ts`.

## Website

- Pages are in `app/[locale]/(public)` and their larger pieces in `features/website`. The contact form is in `features/contact`.
- `createPageMetadata` in `lib/metadata.ts` sets title, description, canonical address and social preview. Use it on every indexed page: Next.js replaces `openGraph` as a whole, so a page that sets part of it by hand loses the image.
- `app/[locale]/opengraph-image.tsx` draws the social preview at build time. Image routes cannot read the language from `next/root-params`, so it is passed to `getTranslations`.
- `app/sitemap.ts` lists `indexedRoutes` from `config/routes.ts`, in every enabled language.
- Photos are listed in `config/photos.ts` with their credits, and described in `messages/en/photos.json`. They come from Unsplash through the Next.js image optimizer, so visitors never contact Unsplash.
- The contact form does not send anything. Connecting it means replacing the "done" step with a server action, and updating the form's notice, the privacy policy and a test that guards the demo wording.
- The privacy policy describes real behavior. Update it, and its date, before adding analytics, cookies or anything that stores data.

## Community

The community in `features/community` is a demonstration without a server.

- `data/` holds the fictional members, posts, testimonies, prayer requests and notifications, typed by `types/community.ts`. Time stands still at `demoNow`, so ages like "3 days ago" stay the same.
- `CommunityProvider` in `hooks/use-community.tsx` keeps reactions, comments, follows, saved posts and new posts in memory, using the reducer in `utils/reducer.ts`. A reload clears them. Components only call `useCommunityActions()`, so connecting a server means replacing those actions.
- The only thing stored on the device is the opening tab (`hooks/use-start-tab.ts`). Do not store posts or prayer requests in the browser.
- New posts get `local-…` ids. The server does not know them, so the detail pages let those ids through and the view looks them up.
- A demo request that is anonymous or for the community only hides its text in lists. A community-only request cannot be shared by link. **These rules are display only.** With accounts, the server must enforce them.
- An anonymous request has `author: null`. The name must never reach the browser.
- Member ids use underscores, because `proxy.ts` skips addresses with a dot.
- The pages are not indexed and not in the sitemap.
- Next.js keeps recently visited pages mounted but hidden, so filters are still set when someone returns.

## Messages and connections

`features/communication` is a demonstration without a server, built like the community.

- `SocialProviders`, in the `(social)` layout, holds the state of the community and of messages, so following, blocking and connecting stay the same while moving between them.
- `CommunicationProvider` in `hooks/use-communication.tsx` keeps everything in memory, using `utils/reducer.ts`. Components only call `useCommunicationActions()`. Connecting a server means replacing those actions and filling the state from it.
- A conversation is `direct` (its id is the member's id) or a `group`. Pages for groups made in the tab have a `local-` id and exist only in that tab.
- Nobody answers. The demo does not imitate live replies, typing or delivery.
- Only one thing is stored on the device: whether the details panel is open (`hooks/use-details-open.ts`).
- Chosen photos stay in the browser as `blob:` addresses. Other files are shown by name and size and are not read.
- **Blocking, request preferences, muting and reporting change the display only.** With accounts, the server must enforce them. Messages are not encrypted, and the interface must not suggest that they are.

## Navigation

`config/navigation.ts` defines the website, footer, platform and admin menus as typed `NavItem` lists. The menus of the community and of messages are in `navigation.ts` of their features. `except` lists pages below an address that belong to another item. Header, footer, sidebar, menu drawer and bottom bar all read from it.

- `status: "planned"` items are shown as "Soon" and are not links, so no menu leads to a missing page. Change it to `"available"` when the page exists.
- `inBottomBar` puts an item in the bottom bar on small screens. `shortKey` gives it a shorter name there.
- `NavLink` sets `aria-current="page"`, on a section and the pages below it. `exact` limits it to one page.

### Permissions

An item can name a permission in `requires`. `visibleItems(items, permissions)` removes items the person may not see.

This only hides links. **It does not protect pages.** `admin/layout.tsx` currently passes `admin.access` to everyone, because no accounts exist and the shell holds no data. The authentication phase must:

1. check the session on the server in the admin pages and in every admin action,
2. pass the person's real permissions to `visibleItems`.

## Languages

English is the only language switched on. Albanian, Swedish, German, Spanish and French are registered in `i18n/config.ts`.

- English is served without a prefix (`/home`). Others get one (`/sq/home`).
- Text lives in `messages/<code>/`. English defines the message types, so a wrong key fails the type check.
- A key missing from a translation shows the English text.
- Dates and numbers use the named formats in `i18n/formats.ts` through `useFormatter`.
- Layouts use logical properties (`ps-`, `ms-`, `start-`), so right-to-left languages can be added.
- Client components receive only the `Common` messages. Pass other text to them as props, or add the namespace in the root layout.

### Switch a language on

1. Create `messages/sq/index.ts` with the same shape as `messages/en`.
2. Add its loader to `translations` in `messages/index.ts`.
3. Set `enabled: true` in `i18n/config.ts`. A test fails if step 2 is missing.
4. Check that the font covers the script. Latin and extended Latin are loaded.
5. Add a language switcher to the header. There is none yet, because there is nothing to switch to.

## Backend

There is none. When it arrives, data access belongs in the feature that owns it (`features/<name>/`), called from server components. Components in `components/` receive data as props and never fetch it.

## Decisions

| Decision | Reason |
|---|---|
| Planned areas are text, not placeholder pages | Nothing pretends to work |
| One `AppShell` for platform and admin | Both need the same behavior; only items and tone differ |
| Base UI for overlays and fields | Focus handling and keyboard support are hard to get right by hand |
| Tailwind's default colors and scales removed | Only One in Christ tokens can be used |
| Light theme only | The brief defines one palette. Components use token names, so a second theme can be added in the tokens |
