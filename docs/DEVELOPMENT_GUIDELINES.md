# Development guidelines

Read the guide for the installed Next.js version in `node_modules/next/dist/docs/` before using an API; this version differs from older ones.

## Before you finish a change

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

Then look at the page at phone and desktop width, and use it with the keyboard only.

## Components

- Files use kebab-case, components PascalCase. One main component per file.
- Export the props type (`ButtonProps`). Accept `className` last, joined with `cn()`.
- Start as a server component. Add `"use client"` only for state, effects or browser events, on the smallest part that needs it.
- Use `Button` to do something and `ButtonLink` to go somewhere.
- Use token utilities (`bg-primary`, `text-heading-2`). Tailwind's default colors, such as `bg-green-600`, do not exist here.
- Use logical classes: `ms-`, `pe-`, `start-`, not `ml-`, `pr-`, `left-`.
- New type sizes, shadows or widths must also be added to `lib/cn.ts`, or class overrides will not work for them.

## Text

- No text in components. ESLint reports it.
- Pages and layouts read text with `useTranslations`. Components in `ui` receive it as props.
- Leave room for longer languages: use `min-h-` rather than fixed heights, and let text wrap.
- Do not build sentences from pieces; use placeholders in the message.

## Links

Import `Link`, `useRouter`, `usePathname` and `redirect` from `@/i18n/navigation`, never from Next.js, so the language is kept. ESLint reports this too. Take addresses from `config/routes.ts`.

## Accessibility

- One `h1` per page, normally through `PageHeader`; heading levels in order.
- Each layout has one `<main id="main-content">`, which the skip link targets.
- Every control has a visible label or an accessible name.
- Touch targets are 44px. The small button size, 36px, is for dense areas.
- New color pairs are added to `tests/tokens.test.ts`.

## Honest interfaces

Quote Scripture word for word, name the translation, and keep quotations in `messages/en/scripture.json`. Do not show features that do not work, or invented people, numbers and testimonials. Mark previews as previews. The community and messages demonstrations are the one exception for invented people and stories: they stay in the `data` folders of `features/community` and `features/communication`, stories are labeled as fictional, and no real person's face is given an invented story.

## Add a page

1. Add its address to `config/routes.ts`.
2. Create `page.tsx` in the route group of its layout.
3. Add its text to `messages/en/`, with `metaTitle` and `metaDescription` (160 characters at most) if it is a website page, and pass them to `createPageMetadata`.
4. If it belongs in a menu, add it to `config/navigation.ts`, or set the planned item to `"available"`.

## Add a feature

1. Create `src/features/<name>/` with only the files it needs, for example `components/`, `queries.ts`, `actions.ts`, `types.ts`.
2. Create `messages/en/<name>.json` and register it in `messages/en/index.ts`.
3. Keep pages in `app/` thin: they read parameters, call the feature and arrange its components.
4. Follow the import direction in [Project structure](PROJECT_STRUCTURE.md#which-way-imports-go).
