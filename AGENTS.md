# AGENTS.md

Contract for any coding agent working in this repository. It is a Nuxt 4 static site that the
Mello platform builds with `npx nuxt generate` and deploys to Bunny CDN.

## Project map

| Path | What lives there |
| --- | --- |
| `site.config.ts` | Branding, persona, chips. **The platform seeder overwrites this file.** |
| `site.style.ts` | Chat presentation (`variant`: `glass` \| `solid`, `density`, token overrides). Never overwritten. |
| `site.zones.ts` | Zone choices: hero mode/media/component, menu, chat placement. **Never overwritten by the seeder or template updates.** |
| `site.settings.json` | Overrides written by the Mello Customize UI (identity, style, zones). Read through `site.settings.ts`; never edit or write it from the template. |
| `bunny.jsonc` | Deploy config. **The seeder overwrites this file**; its site names are the Bunny zone names (`<slug>`, `<slug>-preview`). Never run the Bunny CLI here. |
| `content/**` | Authored markdown and YAML: nested pages (`pages/<path>.md`), FAQ, answer cards, forms. The repository is the source of truth. |
| `app/layouts/default.vue` | Renders the four zones. `NuxtPage` is always mounted inside the page overlay's kept-mounted dialog so routing works. |
| `app/components/zones/` | The four stock zones: hero, menu, page overlay, chat. |
| `app/components/chat/` | Chat internals: thread sheet, composer, cards, forms, media modal. |
| `app/plugins/ui-agent.client.ts` | The ui-sdk agent bridge: agents can read every named control and fill fields; `data-agent-confirm` steps are refused. |
| `app/tests/` | Vitest tests (Nuxt environment) for zones, media modal and agent wiring. |
| `app/components/sections/` | Stock section components plus the shared `section-shell` / `section-items` / `section-renderer`. |
| `app/components/ui/` | Shared pieces: glass panel, chip, avatar, page shell. |
| `app/components/custom/` | **User components live here. Template updates never touch this folder.** |
| `app/pages/` | Prerendered routes. `index` is the hero/chat home; other routes render inside the page overlay. |
| `app/composables/` | `useSiteConfig`, `useSiteContent`, `useSiteChat`, `useCosmeticStream`, `useSiteZones`. |
| `modules/site-content.ts` | Build-time markdown compiler; exposes the `#site-content` module. |
| `server/routes/` | `sitemap.xml`, `llms.txt`, `.well-known/agent.json`. |
| `shared/site.ts` | Types plus the section-id → route mapping used by the build, pages and server routes. |
| `shared/section-catalog.ts` | Section inventory: id, component name, markdown source, variants, when to use. |
| `shared/hero-presets.ts` | Stock hero gallery catalog: preset ids, categories, knob schemas, defaults and the preview parser. |
| `build/validate-content.ts` | Content checks (catalog, routes, FAQ, aliases, chips, links) used by the build and `pnpm check:content`. |

## The four zones

1. **Hero** (`app/components/zones/hero-zone.vue`) fills the viewport. `site.zones.ts` sets
   `hero.mode`: `solid`, `gradient`, `image`, `video`, or `scroll-frames` (the last is a documented
   hook for a future scroll-driven frame sequence; currently renders media as a still).
   Copy comes from `content/sections/hero.md`. Prompt chips come from `site.config.ts`.
2. **Menu** (`menu-zone.vue`) is one centered top pill with four zones: logo (required), nav
   (optional), CTA (optional), menu button (required). The menu button opens a top drawer:
   New chat (always top-level), Recent (localStorage), Pinned, then Suggestions, Articles, Answers,
   Pages and Preferences as drill-in pages. Sections are not shown to visitors. There is no left sidebar.
   Details: `.agents/skills/mello-site/references/menu.md`.
3. **Page overlay** (`page-overlay-zone.vue`) is a full-screen ui-sdk Dialog with an X in the upper
   right. Routes remain real URLs (`/about`, `/works`, …) for SEO and deep links; clicking a page
   pushes the route and the overlay opens over the hero. Direct loads render the same overlay.
   The dialog is `keep-mounted` so `NuxtPage` is never conditionally rendered — Nuxt warns
   (`NUXT_E4011`) and routing breaks if it is.
4. **Chat** (`chat-zone.vue`) keeps the composer and footer fixed at the bottom. Messages open in a
   non-modal Popover anchored above the composer: an outside press or Escape dismisses it, and
   sending a new message reopens it. The chat zone stays mounted behind the page overlay and is
   marked `inert`/`aria-hidden` while a page route is open, so closing the overlay reveals it
   smoothly without a remount flash.

The document itself never scrolls (`html { overflow: hidden }`); the hero, page overlay and chat
sheet each scroll inside themselves. Keep it that way — no second scrollbar.

Hero media files go in `public/images/` as one `hero.*` file (priority: webp > avif > jpg > jpeg >
png > svg > mp4 > webm) and are configured in `site.zones.ts` (`hero.mode`, optional
`hero.media_url` override) — never in `site.config.ts`, which the seeder overwrites. Full recipe
and checklist: `.agents/skills/mello-site/references/hero.md`. The stock hero gallery
(`hero.layout` + `hero.props`, catalog in `shared/hero-presets.ts`, presets in
`app/components/hero/presets/`) is documented in
`.agents/skills/mello-site/references/hero-gallery.md`.

## Site setup for the builder agent

When a user creates a site, run the standard process in
`.agents/skills/mello-site/references/site-setup.md`:

1. **Quick start** with five questions only: site name, one-line description, primary color,
   logo (optional) and contact. Apply branding in `site.config.ts`, layout choices in
   `site.zones.ts`, and write the first content files under `content/`.
2. **Content triage interview** in small batches: decide what is answered in chat and what needs a
   page. Default to chat. Pages are for things that need scanning, visuals, links or forms (menu,
   services with prices, portfolio, booking, legal); everything that answers a question belongs in
   the FAQ and an answer card.
3. **Validate**: run `pnpm check:content` and `npx nuxt generate`.

Keep the page count small. Do not create a page just because a preset has one.

## Customization hierarchy

Follow this order; it is what keeps template updates safe.

1. Edit `site.config.ts`, `site.style.ts`, `site.zones.ts` and `content/*.md`. Always safe.
2. Compose existing stock components in `app/pages/` or in a zone.
3. Put new components in `app/components/custom/`. Nuxt auto-imports them by file name.
4. Never edit `node_modules/@mello-sdk/site-shell`. It is a versioned dependency. Override by
   wrapping its exports (`mergeThemeTokens`, `SiteThemeTokens`), never by forking.

Custom components read theme through `useSiteConfig()` (CSS variables and token values), never
hardcoded colors, so they keep working across branding changes and both chat styles.

## Settings overrides

`site.settings.json` is written by the Mello Customize UI; `site.settings.ts` is a thin typed
wrapper. The template only reads it. Precedence is **settings → `site.style.ts` / `site.zones.ts` →
`site.config.ts`**: nested objects merge deeply and a present leaf wins. `readSiteSettings()` in
`shared/site-settings.ts` performs the merge, and `useSiteConfig()`, `useSiteZones()` and the
server routes all read through it. Never edit or write `site.settings.json` by hand.

## Customization menu

This is the full list of supported knobs. Keep the default unless the user asks for a change; when
you build a site, briefly offer the relevant options and apply only what they choose.

| What | Default | Set in | Notes |
| --- | --- | --- | --- |
| Site name / description | preset | `site.config.ts` | Seeded; also used in meta and JSON-LD. |
| Logo | `/logo.svg` | `site.config.ts` `theme.logo_url` | Image URL; the site name is always shown next to the logo. The placeholder `/logo.svg` is a transparent mark rendered in the current menu text color. |
| PWA icons / favicon | `/logo.svg` | `public/logo.svg`, then `pnpm icons` | Regenerates favicon, Apple touch icon and manifest icons. Details: `.agents/skills/mello-site/references/pwa.md`. |
| Primary / secondary color | preset (blue) | `site.config.ts` `theme.*`, overridable in `site.style.ts` `accent_color` / `accent_secondary_color` | `site.style.ts` is durable; the seeder owns `site.config.ts`. |
| Canvas background | color-mode default | `site.style.ts` `background_color`, or the Customize UI via `site.settings.json` | Overrides `--chat-canvas` for both chat variants. |
| Font family | Inter (Google Fonts) | `site.style.ts` `font_family`, or the Customize UI via `site.settings.json` `style.font_family` | Accepts a Google Font family name or CSS font stack; sets `--site-font-family`. Empty keeps Inter. |
| Background media | `hero.*` in `public/images/` | `site.zones.ts` `hero.mode` + optional `hero.media_url` | Modes: solid, gradient, image, video, scroll-frames. |
| Hero mode / media / component | image, `hero.*`, none | `site.zones.ts` `hero.mode`, `hero.media_url`, `hero.component` | Modes: solid, gradient, image, video, scroll-frames, interactive. Interactive renders a component from `app/components/custom/`. |
| Hero layout preset | stock media hero | `site.zones.ts` `hero.layout` + `hero.props`, or the Customize UI via `site.settings.json` | Catalog in `shared/hero-presets.ts`; presets in `app/components/hero/presets/`. |
| Suggestion chips | preset | `site.config.ts` `suggested_chips` | Shown one at a time in the chat composer bottom toolbar while the thread is empty; also the default menu prompts. The Customize UI writes `site.settings.json` `identity.suggested_chips`, which overrides this; `site.zones.ts` `menu.prompts` overrides both for the menu. |
| Persona | preset | `site.config.ts` `agent_persona` | Drives the chat agent's voice. |
| Page set | preset | `site.config.ts` `content_sections` | Each id maps to a route and a stock section. |
| Pill nav links | none | `site.zones.ts` `menu.nav` | Optional inline links. |
| Pill CTA | "Start a chat" → `/` | `site.zones.ts` `menu.cta` | `null` hides it. |
| Command-menu pinned | none | `site.zones.ts` `menu.pinned` | Route list. |
| Command-menu suggestions | `suggested_chips` | `site.zones.ts` `menu.prompts` | Empty means fall back. The UI label is Suggestions. |
| Command-menu pages | curated list | `site.zones.ts` `menu.pages` | `"all"` or a route list; `/` and `/articles` are omitted because New chat and Articles cover them. Free pages with `nav && !hidden` join the same flat tree. |
| Command-menu preferences | install + theme | capabilities | Install app is always present: it opens the native install prompt when available, otherwise shows browser/iOS instructions. Theme cycles light/dark/system. `menu.actions` is accepted for settings compatibility but ignored; New chat is always top-level. |
| Chat feature zones | all off | `site.zones.ts` `chat.features` | Reserved for human handoff, support, voice and attachments. Chat components expose `header`/`before`/`after`/`footer` and composer bottom-toolbar `leading`/`trailing` slots. |
| Chat style | `solid` | `site.style.ts` `variant` | `glass` or `solid` (translucency/radii). |
| Color mode | `system` | `site.style.ts` `color_mode` | `system` follows the visitor's OS; or `light` / `dark`. |
| Density | `comfortable` | `site.style.ts` `density` | `comfortable` or `compact`. |
| Any CSS token | theme | `site.style.ts` `tokens` | Escape hatch, e.g. `{ "--chat-radius": "28px" }`. |
| Page copy / FAQ / answers | template | `content/*.md` | Markdown contracts below. |
| Identity, style and zone overrides | platform | `site.settings.json` | Written by the Customize UI; read-only in the repo. |
| Custom components | none | `app/components/custom/` | Never touched by template updates. |

Not customizable: the Recent zone in the command menu (visitor's browser storage), and anything
inside `node_modules/@mello-sdk/site-shell` (wrap it instead).

When a user asks for something outside this list, say so and propose the nearest supported option
instead of forking the shell or adding per-site layout divergence.

## Commands

```bash
pnpm install          # install dependencies
npx nuxt generate     # build the static site into .output/public
npx nuxt dev          # local dev server
pnpm test             # vitest (Nuxt environment) for zones, media modal and agent wiring
pnpm check:content    # validate sections, FAQ, aliases, chips, menu routes and internal links
pnpm lighthouse       # Lighthouse CI (accessibility gate) against the built site; needs Chrome
```

Deploys run through the platform's `deploy_site` tool. Never run the `bunny` CLI in this repo and
never commit credentials. Do not commit `.env`; the build-time config arrives from the platform.

A GitHub Actions workflow at `.github/workflows/bunny-sites.yml` builds and deploys on every push
to `main`. The platform writes this file and sets the Bunny API key secret at site creation. Do not
delete or modify this workflow: it is managed by the platform. A content save triggers a single
commit, which triggers one Actions run.

## Content formats

These files are the source of truth for the site and its chat knowledge. Media is not stored in the
repo: markdown images point at Bunny pull-zone URLs (e.g. `/media/front-desk.jpg`).

- **Pages** (`content/pages/<path>.md` → `/<path>`): frontmatter `title` and `description`, plus
  optional `nav` (default true unless hidden), `nav_label`, `order`, `hidden`, and `data` keyed by
  MDC component name. The body is MDC. Path segments match `[a-z0-9-]`, max depth 5; `index`,
  `api`, `chat`, `404` and `_nuxt` are reserved first segments. `guides.md` and
  `guides/how-to.md` coexist as `/guides` and `/guides/how-to`.
- **FAQ** (`content/faq.md`): each `## Question` heading starts an entry and everything until the
  next `##` is the answer. Lines starting with `#` or `<!--` are ignored, and entries with an empty
  answer are dropped.
- **Sections** (`content/sections/<id>.md`): plain markdown. The first `# Heading` becomes the
  section title and the first paragraph becomes the summary. Bullets containing pipes become cards:
  `- Title | meta | body | link | image`.
- **Answer cards** (`content/answers/<id>.md`): frontmatter with `id`, `question_aliases`,
  `follow_up_chips`, then the body, then optional `## Media` (bulleted URLs) and `## Actions`
  (bulleted `[label](url)` links, optionally `| variant`). The template extends the platform's
  action format with an optional `| variant` suffix (`primary`, `secondary`, `link`); the platform
  emits plain links, and the template parser and card renderer handle the extension locally.
- **Forms** (`content/forms/<key>.yml`): form definitions. The template does not parse these yet.

## MDC components

- Components live in `app/components/content/`; custom ones may live in
  `app/components/custom/content/`.
- Files are named `mdc-<tag>.vue` so they never collide with stock components:
  `mdc-section-pricing.vue` is `::section-pricing`.
- The page provides its frontmatter `data`; a component calls `usePageData<T>()` (or
  `usePageData<T>("key")`) and renders an empty state when its entry is missing.
- `@nuxtjs/mdc` parses MDC at build time and the page renders the AST with `MDCRenderer`. There is no
  `@nuxt/content` and no `useContent()`.

## Routing

- `app/pages/[...slug].vue` resolves nested pages; specific routes always win over it.
- Breadcrumbs derive from path segments, and a folder index page lists its direct children.
- Unknown slugs render the 404 page.

## Chat styles

`site.style.ts` selects a style; both styles render the same zones and only differ in CSS tokens
under `app/assets/css/chat/`. It also overrides branding: `accent_color` / `accent_secondary_color`
(empty = use `site.config.ts`), because the seeder can overwrite `site.config.ts`. Details:
`.agents/skills/mello-site/references/theme.md`.

- `glass`: light canvas, frosted translucent panels, large radii.
- `solid` (default): dark canvas, near-opaque surfaces, tighter radii.

To add a style, add one token file under `app/assets/css/chat/`, import it in
`app/assets/css/main.css`, and add its name to `CHAT_STYLE_VARIANTS` in `shared/site.ts`.

## Chat runtime

The chat calls the platform API. `MELLO_SITE_TOKEN` and `MELLO_API_ORIGIN` are read from
`process.env` in `nuxt.config.ts` and baked into `runtimeConfig.public.mello`. The widget script
(`/v1/sites/:token/widget.js`) is preferred; `useSiteChat` falls back to a direct
`POST /v1/sites/:token/chat`. Without a token the UI shows a visible "chat unavailable" state.
Append `?chat=mock` to the URL to exercise the interface with deterministic mocked responses;
menu navigation preserves that query parameter so you can test chat on page overlays too.

## UI library

This repo uses `@ui-sdk/vue` and `@ui-sdk/core`. Before building UI, follow
`.agents/skills/ui-sdk/SKILL.md` and read `node_modules/@ui-sdk/vue/docs/llms.txt`. Import from
per-component entries (`@ui-sdk/vue/dialog`), style from `data-slot` and state attributes, and name
every control. Site-specific conventions are in `.agents/skills/mello-site/SKILL.md`.

Icons come from `@vicons/fluent` (Fluent UI System Icons). Use Fluent icons for all UI in this
repo unless the user explicitly asks for another icon set; import icons from their own entry so
the whole set is never bundled, e.g. `import History24Regular from "@vicons/fluent/es/History24Regular"`.

The interface is agent-ready: `app/plugins/ui-agent.client.ts` creates the bridge once and registers
the WebMCP tools. Agents can read every named control and fill fields; anything marked with
`data-agent-confirm` (form submissions, chat sends) is refused, so a person performs those. In dev,
`window.mello_agent` exposes the bridge for console checks (`snapshot()`, `act()`, `query()`). When
you add a control, name it, and add `data-agent-confirm` if an agent must not trigger it alone.

## Analytics

`@mello-sdk/analytics` initializes in `app/plugins/analytics.client.ts` from build-time
`MELLO_ANALYTICS_KEY` and `MELLO_ANALYTICS_CONFIG_ID` (injected like the chat config, via
`runtimeConfig.public.mello`). It auto-tracks pageviews, including SPA navigations, so do not add a
manual router hook or an analytics `<script>` tag (that endpoint is for legacy embeds). If the env
vars are absent the bridge is disabled and the site works normally.

Consent is required before the SDK starts: `AnalyticsConsent` shows a banner when a key exists and
no choice is stored, and the plugin only creates `MelloAnalytics` after **Accept**
(`mello_analytics_consent=granted`). **Decline** stores `denied` and no cookie is written.

`useSiteChat().visitorId()` uses `mello.getAnonymousId()` so pageviews and chat questions share one
anonymous id; it falls back to the widget visitor id or localStorage only when analytics is absent
or not consented.

Do **not** client-side track chat questions, form submissions or bookings: the platform already
records those server-side with the site's `config_id`, and double-tracking corrupts counts.

## Keyboard shortcuts

Keys live in `app/config/shortcuts.ts`. To add one:

1. Add the chord there (`mod` = Command on Apple, Control elsewhere), e.g. `open_menu: "mod+k"`.
2. Register it where it acts:
   - ui-sdk components with a `shortcut` prop (drawer, dialog and menu triggers) take it directly:
     `<DrawerTrigger :shortcut="shortcuts.open_menu">`.
   - Anywhere else, call `useShortcut(shortcuts.focus_chat, handler, { description })` from
     `@ui-sdk/vue/shortcuts`. It unregisters when the component unmounts, pauses while a modal is
     open, and can be scoped with `scope` / `when`.
3. Keep chord strings in the config file, never inline in components.

Current: `mod+k` opens the menu drawer, `mod+j` focuses the chat input.

## Reporting

When you finish a change, report the commands you ran with their exit codes, anything you could not
verify, and anything the docs or types got wrong.
