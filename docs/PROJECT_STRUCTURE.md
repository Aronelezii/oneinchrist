# Project structure

```
src/
  app/
    globals.css            Base styles; imports the tokens
    [locale]/
      layout.tsx           Root layout: language, fonts, skip link
      error.tsx            Shown when a page fails
      (public)/            Website pages, not-found page, design system
      (auth)/              Sign-in area
      (platform)/          Member area
      (social)/            Community, messages and connections
      admin/               Administration
      opengraph-image.tsx  Social preview image
    sitemap.ts, robots.ts  For search engines
  components/
    ui/                    Basic controls. No translations, routes or business rules
    shared/                Page-level pieces built from ui: Container, PageHeader, states
    layout/                Headers, footer, sidebar shell, menus
    brand/                 Logo
  features/
    website/               Sections of the public pages
    contact/               Contact form and its checks
    communication/         Messages, groups, requests and connections, with demo data
    community/             Feed, posts, testimonies, prayer, profiles, with demo data
  config/
    routes.ts              Every address in the app
    navigation.ts          Every menu, and the permission names
    divisions.ts           The eight divisions
    photos.ts              Every photo, with its source and credit
    site.ts                Public address of the site
  i18n/                    Languages, routing, formats, message fallback
  messages/en/             English text, one file per area
  lib/                     Small functions without React
  styles/tokens.css        Design tokens
  types/                   Type declarations
  proxy.ts                 Resolves the language of each request
tests/                     Unit tests
docs/                      Documentation
```

Folders in parentheses are route groups. They choose a layout and do not appear in the address.

## Folders that come later

These do not exist yet, because they would be empty:

- `src/features/<name>/`: the components, data access and types of one division (`bible`, `discipleship`, `media`, `missions`, `churches`). The [development guidelines](DEVELOPMENT_GUIDELINES.md#add-a-feature) explain how to add one.
- `src/hooks/`: React hooks used by more than one feature.
- `public/`: images and files served as they are. Photos are loaded through `config/photos.ts` instead. The browser icon is `src/app/icon.svg`, and fonts are managed by `next/font`.

## Which way imports go

```
app  ->  features  ->  components/layout, components/shared  ->  components/ui  ->  lib
```

Code imports from the right, never from the left. One feature does not import from another; what two features share moves to `components/shared` or `lib`. There is one exception, in one direction: `communication` uses the members, pictures, follow button and search field of `community`. `community` never imports `communication`; a page passes in what it needs, as on the member profile.
