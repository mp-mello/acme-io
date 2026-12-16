# Menu zone

The menu is one centered pill fixed at the top of the viewport. Its button opens a top drawer
("command menu"). There is no sidebar.

## Shape

```
┌──────────────────────────────────────────────────────────┐
│ [logo]   [nav link] [nav link] ...   [cta]   ( menu )      │
└──────────────────────────────────────────────────────────┘
   required    optional                optional  required
```

- **Logo** (`required`): links to `/`. Renders `theme.logo_url` from `site.config.ts` when set
  and always displays the site name wordmark next to it. The placeholder `/logo.svg` is a
  transparent mark masked with the current text color, so it follows the theme instead of
  carrying a fixed brand background.
- **Nav** (`optional`): inline links from `menu.nav`. Empty by default.
- **CTA** (`optional`): one soft accent button from `menu.cta`. Default
  `{ label: "Start a chat", to: "/" }`; set `cta: null` to hide it. It navigates to `to` and focuses
  the chat input.
- **Menu** (`required`): the accent-filled icon button that opens the drawer. It stays visually
  distinct from the pill surface in both styles.

Under 640px, nav and CTA collapse into the drawer; the pill shows logo + menu only.

## Command menu (top drawer)

`Drawer` from `@ui-sdk/vue/drawer` with `side="top"`, opening as a sheet inset from the top and
sides: `width: min(25rem, 100vw - 2rem)`, `min-width: min(16rem, 100vw - 2rem)`, `max-width: 25rem`,
`margin-top: 0.75rem`, 16px radius, hidden native scrollbar. On mobile it is
`min(25rem, 100vw - 1rem)` with a 0.5rem top inset. `initial-focus` targets the command input, so
arrow keys move the command highlight, not the drawer scroll.

The main page renders these groups (empty groups are omitted):

| Zone | Source | Customizable |
| --- | --- | --- |
| **Chat** | always renders **New chat** as a top-level command | no |
| **Recent** | browser `localStorage` | **no** |
| **Pinned** | `menu.pinned` routes | yes |
| **Browse** | parent rows that open the categories below | yes, through their sources |

Selecting a Browse row opens its category with a slide animation:

| Category | Source |
| --- | --- |
| **Suggestions** | `menu.prompts`, or `site.config.ts` `suggested_chips` when empty |
| **Articles** | `content/articles/*.md` |
| **Answers** | FAQ questions + answer-card aliases (deduped against suggestions) |
| **Pages** | `menu.pages` (`"all"` or a route list) plus free pages with `nav && !hidden`; one flat visitor list with nested paths indented. `/` and `/articles` are omitted because New chat and Articles cover them. |
| **Preferences** | **Install app** (native prompt when available, otherwise browser/Home Screen instructions) + **Theme** (cycles system/light/dark) |

Sections are intentionally not shown to visitors; `content_sections` remain builder metadata that back
stock pages. `menu.actions` is accepted for settings compatibility but ignored, because New chat is
always top-level and Preferences covers install/theme.

The command input filters the current page. A Back row at the top of every sub-page returns to the main page; Backspace in an empty search does the same, and Escape goes back one level before it closes the drawer.

### Recent zone (do not customize)

`app/composables/use-recent-chats.ts` stores up to 8 completed conversations per site:

- Key: `mello_recent_chats_<last 8 chars of the chat token>` (or `..._local` without a token).
- Entry: `{ id, title, updated_at, messages }`, where `title` is the first user question and
  `messages` is the serialized thread.
- Written after each completed answer; clicking an entry restores the thread and closes the drawer.
- This is the only local conversation storage. Don't add other transcript persistence.

## Configure it

Edit **`site.zones.ts`** (never seeded):

```ts
export const site_zones = {
  // ...
  menu: {
    nav: ["/about", "/works"],
    cta: { label: "Start a chat", to: "/" },   // or null
    pinned: ["/pricing"],
    prompts: ["Office hours"],                 // [] = suggested_chips
    pages: "all",                              // or ["/pricing", "/contact"]
  },
};
```

Labels resolve automatically: known page routes use their page title, section routes use the
section title from `content/sections/*.md`, anything else is derived from the path.

## Styling

- Pill and drawer surface: `--chat-panel-bg`, `--chat-panel-border`, `--chat-panel-blur`,
  `--chat-panel-shadow` (glass and solid variants live in `app/assets/css/chat/*.css`).
- Menu button: `--chat-accent` / `--chat-accent-contrast`.
- Nav/CTA: `--chat-muted`, `--chat-accent`.
- The search input matches the chat composer: no border, lighter composer surface tone, and
  `calc(var(--chat-composer-radius, 22px) - 6px)` rounding.
- Deliberately tight rounding in the command palette: 6px item highlight, 16px drawer. The search
  input follows the composer radius token; never go back to the large panel radius for other parts.
- Sub-pages slide in (`menu-page-in` forward, `menu-page-back` when going back), driven by
  `data-direction` on `.menu-zone__page`.
- Never hardcode colors; read the tokens so both styles keep working.

## Agent checklist

When a user asks to change the menu:

1. Content changes go in `content/**` (pages, FAQ, answers). Menu presentation (links, CTA,
   pinned, prompts, actions, pages) goes in `site.zones.ts`.
2. Do not touch the Recent zone or its storage key; it belongs to the visitor's browser.
3. Run `pnpm test` (menu tests cover pill zones, drawer zones order, Recent storage, filtering) and
   `npx nuxt generate`.
4. Keep exactly one control named "Open menu" so the agent bridge can resolve it.
