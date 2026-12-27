# Design system

See every component at `/design-system`. Tokens are defined in `src/styles/tokens.css`, and each becomes a Tailwind utility.

## Idea

The symbol is four separate parts that form one circle, and the space they share is a cross. The rest of the interface stays quiet: flat color, plain lines, one sans-serif family, and a serif used only for Scripture. On the website the same four parts return as photographs in the hero (`SymbolPhotos`) and as the single round corner of each division tile.

## Color

| Token | Value | Use |
|---|---|---|
| `forest` | `#193B35` | Dark panels, hover on primary |
| `green`, `primary`, `focus` | `#285B4C` | Actions, links, focus ring |
| `sage` | `#A9C2AD` | Accent on forest, brand shapes |
| `sage-soft` | `#E3EBE1` | Selected items, secondary buttons |
| `ivory`, `canvas` | `#F8F7F2` | Page background |
| `surface` | `#FFFFFF` | Cards, inputs, sidebar |
| `surface-muted` | `#F0F1EA` | Quiet areas, hover |
| `ink` | `#202A27` | Text |
| `ink-muted` | `#5C6661` | Secondary text |
| `on-dark`, `on-dark-muted` | `#FFFFFF`, `#C9D8CC` | Text on forest |
| `line` | `#E6E9E4` | Dividers |
| `line-strong` | `#87918B` | Edges of inputs and outline buttons |
| `line-dark` | `#35554E` | Dividers on forest |
| `success`, `warning`, `danger` | with a `-soft` background each | Status |

Two values differ from the first brand direction. Secondary text was `#737C77`, which is below the 4.5:1 contrast that WCAG AA requires on ivory. Input edges use `line-strong`, because `line` is too faint to show where a control is. `tests/tokens.test.ts` checks these pairs.

Put the class `on-dark` on dark panels so the focus ring turns white.

## Type

Hanken Grotesk for everything, Literata (`font-scripture`) for Bible text only.

| Utility | Size | Use |
|---|---|---|
| `text-display` | 40 to 72px | Website hero |
| `text-title` | 34 to 56px | Website section titles and statements |
| `text-heading-1` | 30 to 40px | Page title |
| `text-heading-2` | 24 to 30px | Section |
| `text-heading-3` | 20px | Group, dialog title |
| `text-heading-4` | 17px | Card title |
| `text-body-lg` | 19px | Introductions |
| `text-body` | 16px | Reading text |
| `text-body-sm` | 15px | Controls, navigation |
| `text-caption` | 13px | Hints, badges |

Each utility also sets line height; headings set weight and letter spacing. Large sizes scale with the screen.

## Space, shape and layout

- **Spacing:** Tailwind's 4px scale.
- **Radius:** `sm` 6px for badges, `md` 10px for controls, `lg` 14px for cards, `xl` 20px for dialogs.
- **Shadow:** `raised` for lifted cards, `overlay` for menus and dialogs. Everything else is flat with a line.
- **Widths:** `max-w-page` 1280px, `max-w-content` 1024px, `max-w-reading` 672px, through `Container`.
- **Breakpoints:** `sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1536. The website menu collapses below `lg`; the sidebar becomes a menu and bottom bar below `lg`.
- **Motion:** short transitions on interaction, one entrance on the large symbol, and `reveal`, which raises a small element into place as it scrolls into view. `reveal` is CSS only; browsers without scroll-driven animations show the element at once. Do not put it on anything visible when the page opens. All of it stops when the visitor prefers reduced motion.

## Components

| Component | Options |
|---|---|
| `Button` | `variant`: primary, secondary, outline, ghost, danger. `size`: sm, md, lg. `loading` |
| `IconButton` | Same, with a required `label` |
| `Field` | `label`, `hint`, `error`, `disabled`; wraps one control |
| `Input`, `Textarea` | Native attributes; place inside `Field` |
| `Switch` | `label`, `checked`, `onChange`; for a setting that takes effect at once |
| `Select` | Native select; `options`, `value`; place inside `Field` |
| `Card`, `CardTitle`, `CardFooter` | `variant`: outlined, raised, muted. `padding`: none, md, lg |
| `Badge` | `tone`: neutral, brand, success, warning, danger |
| `Avatar` | `name`, `src`, `size`: sm, md, lg; shows initials without a photo |
| `Dropdown` | `DropdownTrigger`, `DropdownContent`, `DropdownItem`, `DropdownGroup`, `DropdownLabel`, `DropdownSeparator` |
| `Dialog` | `DialogTrigger`, `DialogContent` (`placement`: center, side, end), `DialogTitle`, `DialogDescription`, `DialogFooter`, `DialogClose` |
| `Popover` | `PopoverTrigger`, `PopoverContent`, `PopoverTitle`; for a panel that isn't a menu |
| `ToastProvider`, `useToast` | Short confirmations with an optional action. Never the only place for something important |
| `Tabs` | `TabsList`, `TabsTrigger`, `TabsContent` |
| `Separator` | `orientation`, `decorative` |
| `Tooltip` | `content`, `side`; extra help only, as touch screens do not show it |
| `Skeleton` | Size with `className` |
| `Container` | `width`: page, content, reading |
| `PageHeader` | `title`, `description`, `actions`; holds the page's `h1` |
| `EmptyState`, `ErrorState` | `title`, `description`, `icon`, `action`, `headingLevel` |
| `LoadingState` | `label`; a spinner, or skeletons as children |
| `ArrowLink` | A text link that leads onward |
| `Photo` | `id` from `config/photos.ts`, `sizes`, `eager`, `decorative`; set the shape with `className` |
| `Verse` | `name` from `messages/en/scripture.json` |
| `ButtonLink` | A link with Button's variants and sizes |
| `AppShell` | `items`, `areaLabel`, `tone`; optional `badge`, `headerEnd`, `sidebarEnd`, `bottomAction`, and `aside` for a third column on wide screens |

`Field` and `ButtonLink` are additions to the Phase 1 list: an input needs a label, and navigation needs a real link.

```tsx
<Field label={t("email")} error={emailError}>
  <Input type="email" autoComplete="email" />
</Field>
```
