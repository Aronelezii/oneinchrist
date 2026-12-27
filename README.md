# One in Christ

One in Christ brings people closer to Jesus Christ by connecting Christians, churches, ministries and communities around the world.

This repository is the web platform. It is at **Phase 1 of 11: foundation and architecture**. The design system, component library, layouts, navigation and language support are in place. No platform features exist yet: there are no accounts, no database and no backend.

## Run it

You need Node.js 22 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000. No environment variables are required. To set the public address, copy `.env.example` to `.env.local`.

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build, then serve it |
| `npm run typecheck` | TypeScript |
| `npm run lint` | ESLint |
| `npm test` | Unit tests |

## Pages

| Address | Layout | What it shows |
|---|---|---|
| `/` | Public | Vision and the eight planned divisions |
| `/design-system` | Public | Every component, with sample content |
| `/welcome` | Authentication | Notice that accounts are not open yet |
| `/home` | Platform | Preview of the app shell |
| `/admin` | Admin | Preview of the admin shell |

`/admin` is **not protected**, because there is no sign-in yet. It holds no data. See [Architecture](docs/ARCHITECTURE.md#permissions) before adding anything to it.

## Technology

| Choice | Why |
|---|---|
| Next.js 16 (App Router), React 19, TypeScript | Pages are prerendered and most components send no JavaScript |
| Tailwind CSS 4 | Design tokens live in CSS and become utilities |
| Base UI | Unstyled, accessible behavior for menus, dialogs, tabs, tooltips and form fields |
| next-intl | Translations, localized addresses, date and number formats |
| Lucide React | Icons |
| class-variance-authority, clsx, tailwind-merge | Typed component variants and safe class overrides |
| Vitest | Unit tests |

ESLint stays on version 9 because the React plugin inside `eslint-config-next` does not support version 10 yet.

## Deploy

`render.yaml` describes a Render web service: `npm ci && npm run build`, then `npm start`. Render deploys the branch the service is set to. Set `NEXT_PUBLIC_SITE_URL` to the public address there; it is read at build time.

## Documentation

- [Project structure](docs/PROJECT_STRUCTURE.md): what each folder is for
- [Architecture](docs/ARCHITECTURE.md): routing, navigation, languages and the reasons behind them
- [Design system](docs/DESIGN_SYSTEM.md): tokens and components
- [Development guidelines](docs/DEVELOPMENT_GUIDELINES.md): conventions and how to extend the platform
