# One in Christ

One in Christ brings people closer to Jesus Christ by connecting Christians, churches, ministries and communities around the world.

This repository is the web platform. The foundation, the public website and **Phases 4 and 5 of 11: the community, messages and connections** are in place. Phase 3, accounts, is postponed until the final integration. The community, messages and connections are a demonstration: the people, posts and conversations are fictional, nothing is sent, and what a visitor adds is lost on reload. There are no accounts, no database and no backend.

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
| `/` | Public | Homepage |
| `/about`, `/mission` | Public | Why One in Christ exists; mission, vision and values |
| `/explore` | Public | The eight divisions and how they connect |
| `/explore/community`, `/bible`, `/media`, `/missions`, `/churches` | Public | One page per division, all below `/explore` |
| `/contact` | Public | Contact form. **Demo only: it checks the fields and sends nothing** |
| `/privacy`, `/terms` | Public | Describe the website as it is now. Not reviewed by a lawyer |
| `/design-system` | Public | Every component, with sample content |
| `/welcome` | Authentication | Notice that accounts are not open yet |
| `/home` | Platform | Preview of the app shell |
| `/community` | Community | Demonstration feed |
| `/community/discover`, `/testimonies`, `/prayer`, `/following`, `/saved`, `/search`, `/notifications`, `/settings` | Community | The other community pages, all below `/community` |
| `/community/posts/…`, `/testimonies/…`, `/prayer/…`, `/members/…` | Community | One post, or one person's profile |
| `/messages`, `/messages/…`, `/messages/groups/…` | Messages | The inbox, one personal conversation, one group conversation |
| `/messages/groups`, `/requests`, `/notifications`, `/search`, `/settings` | Messages | The other message pages, all below `/messages` |
| `/connections`, `/connections/requests`, `/connections/suggestions` | Connections | Connected people, open requests and suggestions |
| `/admin` | Admin | Preview of the admin shell |

`/admin` is **not protected**, because there is no sign-in yet. It holds no data. See [Architecture](docs/ARCHITECTURE.md#permissions) before adding anything to it.

The division pages are below `/explore` because `/community`, `/bible` and similar addresses are kept for the member platform.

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

`render.yaml` describes a Render web service: `npm ci && npm run build`, then `npm start`. Render deploys the branch the service is set to. Set `NEXT_PUBLIC_SITE_URL` to the public address there; it is read at build time. The server must be able to reach `images.unsplash.com`, where it fetches photos before resizing them.

## Documentation

- [Project structure](docs/PROJECT_STRUCTURE.md): what each folder is for
- [Architecture](docs/ARCHITECTURE.md): routing, navigation, languages and the reasons behind them
- [Design system](docs/DESIGN_SYSTEM.md): tokens and components
- [Development guidelines](docs/DEVELOPMENT_GUIDELINES.md): conventions and how to extend the platform
