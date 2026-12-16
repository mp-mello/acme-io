---
name: mello-site
description: Conventions for this Mello Sites repository — the four zones (hero, menu, page overlay, chat), stock section components, generated content projections, answer cards, and how to test locally against the live chat API. Use whenever editing a Mello site repo.
---

# Mello site conventions

A chat-first Nuxt 4 static site with four zones: a full-viewport hero, an upper-right menu flyout,
a Dribbble-style full-screen page overlay, and a global chat input with a bottom-sheet thread.
Routes stay real URLs for SEO and deep links.

`content/**` is the site's content source of truth: nested pages, FAQ, answer cards and forms. Media lives on Bunny, not in the repo.

## Zones (`app/components/zones/`)

| Component | Role |
| --- | --- |
| `HeroZone` | Full-viewport canvas. `site.zones.ts` chooses `solid`, `gradient`, `image`, `video` or `scroll-frames` (stub for scroll-driven frames). Copy from `content/sections/hero.md`, prompt chips from `site.config.ts`. |
| `MenuZone` | Fixed upper-right trigger opening a top drawer with a hierarchical Command palette: New chat always top-level, Recent and Pinned, then Suggestions, Articles, Answers, Pages and Preferences as drill-in pages. Sections are omitted from the visitor menu. No left sidebar. |
| `PageOverlayZone` | Full-screen ui-sdk Dialog with an X in the upper right. Open whenever `route.path !== '/'`; closing pushes `/`. `keep-mounted` keeps `NuxtPage` mounted so Nuxt routing works. |
| `ChatZone` | Fixed bottom sheet. Thread appears above the composer when messages exist. Stays mounted under the page overlay and is inert/aria-hidden on page routes so closing the overlay reveals it without a flash. |

`site.zones.ts` is never written by the seeder or template updates. `useSiteZones()` merges it with
`site.config.ts` (hero media falls back to `theme.background_url`).

### Reference files

Detailed, task-oriented instructions live beside this skill:

| File | Covers |
| --- | --- |
| `references/hero.md` | Background image/video, where files go, `site.zones.ts` modes, agent checklist. |
| `references/hero-gallery.md` | Stock hero presets: catalog contract, knob types, preview query, component rules, platform responsibilities. |
| `references/menu.md` | The top pill: logo, nav, CTA and menu zones, config, mobile collapse. |
| `references/theme.md` | Accent/brand colors: source chain, `site.style.ts` overrides, contrast checklist. |
| `references/pwa.md` | Installability, manifest, service worker, logo → icon generation. |
| `references/page-recipes.md` | Section catalog + blueprints (local service, restaurant, product, help guide) and the builder workflow. |
| `references/content-types.md` | Shared content taxonomy: kinds, repo paths, menu groups, count formulas and the platform panel mapping. |
| `references/moderation.md` | Abuse prevention: layered moderation, category-specific responses, template vs platform responsibilities. |
| `references/site-setup.md` | The standard new-site process: five-question quick start, chat-vs-page triage interview, vanilla default. |

Add one reference file per area as it is refined (menu, page overlay, chat, sections, …), and link
it from this table so agents know where to look.

`app/layouts/default.vue` renders the four zones. Do not conditionally render `NuxtPage` — Nuxt
emits `NUXT_E4011` and client-side routing breaks. The document never scrolls; each zone scrolls
inside itself, so don't add a second document-level scrollbar.

## Chat components (`app/components/chat/`)

| Component | Role |
| --- | --- |
| `ChatThread` | Scrollable message list inside the popover frame: cosmetic streaming, cards, follow-up chips, copy/feedback actions, retry, typing state and unavailable state. |
| `ChatComposer` | ui-sdk Token Input and `@`-mentions (Trigger Menu) above a bottom toolbar with `leading`/`trailing` slots; the leading slot cycles suggestion chips one at a time while the thread is empty. Fixed at the bottom. |
| `ChatCard` | Renders one `SiteContentCard`: answer body, media, actions, inline forms, and section item cards when the answer's intent maps to a section. |
| `ChatForm` | Booking and contact forms that POST to the submissions endpoint. |
| `MediaAnswerCard` | Thumbnail that opens a `youtube-nocookie` modal; Shorts render 9:16. |

`app/components/sections/`: `SectionRenderer` picks a component by section id; `SectionShell`,
`SectionItems` and the stock `SectionHero`/`SectionServices`/`SectionWorks`/`SectionGallery`/
`SectionStats`/`SectionPricing`/`SectionFaq`/`SectionContact`; `SectionGeneric` is the fallback.

`app/components/ui/`: `GlassPanel`, `UiChip`, `UiAvatar`, `PageShell`.

`app/composables/`: `useSiteConfig`, `useSiteContent`, `useSiteChat`, `useCosmeticStream`,
`useSiteZones`.

## Adding a page

Create `content/pages/<path>.md` (nested paths allowed, max depth 5). The route is `/<path>` and is
prerendered automatically.

```md
---
title: Help center
description: Every question in one place.
nav: true
nav_label: Help
order: 2
data:
  pricing:
    items:
      - name: Landing page
        price: 720
---

Body markdown, with optional MDC:

::section-pricing
::
```

`app/pages/[...slug].vue` resolves it. Add a stock section id to `content_sections` in
`site.config.ts` and map it in `shared/site.ts` only when the page is a built-in section route.

## How content surfaces in chat

- Chat answers come from the site's content. The platform owns the retrieval pipeline; the template
  owns the content files and their parser contracts.
- FAQ records render as `## Question` plus an answer body. Keep one question per record and no
  heading levels inside an answer.
- Answer cards arrive in chat as `answer_card` items with `body_markdown`, `media_refs` and
  `actions`, rendered by `ChatCard` and `MediaAnswerCard`.
- `booking_form` and `contact_form` cards render `ChatForm`, which POSTs
  `{ visitor_id, fields, page_url }` to `/v1/sites/:token/submissions/:form_id`.
- Follow-up chips and `@`-mentions always pass a `command` so the answer is deterministic and
  costs no tokens.
- The site records nothing locally: the platform stores transcripts and fires analytics server-side.

## Testing locally

```bash
pnpm install
npx nuxt dev
pnpm test
```

- **Mocked:** open `http://localhost:3000/?chat=mock`. Responses are deterministic, cover section
  commands, answer-card aliases, booking, contact and media cards, and use
  `stream_cosmetic: true`. Menu navigation preserves `?chat=mock` so you can chat on a page
  overlay too. The mock does not read `content/faq.md`; production chat doesn't either.
- **Live:** copy `.env.example` to `.env`, set `MELLO_SITE_TOKEN` and `MELLO_API_ORIGIN`, restart the
  dev server, and reload without `?chat=mock`. The widget script loads first; `useSiteChat` falls back
  to a direct `POST {API_ORIGIN}/v1/sites/{token}/chat`.
- **Direct call:**

  ```bash
  curl -X POST "$MELLO_API_ORIGIN/v1/sites/$MELLO_SITE_TOKEN/chat" \
    -H "Content-Type: application/json" \
    -d '{"question":"Office hours","visitor_id":"anon_local","command":"Office hours"}'
  ```

  A deterministic chip or `@`-mention answer comes back with `tier: "L0"`.
- **Unit tests:** `pnpm test` runs vitest in a Nuxt environment covering the hero, menu flyout,
  media modal and agent wiring. The bridge itself is verified in the browser (the vitest
  environment runs the app and tests in separate module graphs, so a bridge created in a test cannot
  see the components): in dev, `window.mello_agent.snapshot()` lists every named control, and
  `window.mello_agent.act({ steps: [{ ref: "Send", action: "press" }] })` is refused for
  `data-agent-confirm` controls.
- **Build check:** `npx nuxt generate` must produce `.output/public` with `index.html`, every section
  route, `sitemap.xml`, `llms.txt` and `.well-known/agent.json`.

## Styles and hero

`site.style.ts` picks the chat style: `glass` or `solid` (surface translucency and radii), plus
`color_mode` (`system` by default, following the visitor's OS preference, or `light` / `dark`),
`density` and optional token overrides. Both styles render the same zones; the palette lives in
`app/assets/css/chat/color-mode.css` and the variant tweaks in `glass.css` / `solid.css`. Never
hardcode colors or radii in a component — read the tokens or `useSiteConfig()`.

`site.zones.ts` picks the hero mode. `scroll-frames` currently renders the media as a still and is
the hook for a future scroll-driven sequence; do not add layout-specific branching to the zone.

## Guardrails

- Prefer `site.config.ts`, `site.style.ts`, `site.zones.ts` and `content/*.md` edits over component changes.
- Never edit or write `site.settings.json`: the platform's Customize UI owns it. Read it through
  `useSiteConfig()` / `useSiteZones()`.
- Keep one canonical copy of each fact; link instead of duplicating.
- Media stays on Bunny: reference pull-zone URLs, don't add binaries to the repo.
- New components go in `app/components/custom/`.
- Never edit `node_modules/@mello-sdk/site-shell`; wrap its exports instead.
- Never run the `bunny` CLI here and never commit secrets or `.env`.
- Every control needs an accessible name; anything an agent must not trigger alone needs
  `data-agent-confirm`. The bridge in `app/plugins/ui-agent.client.ts` refuses those steps.
- Icons come from `@vicons/fluent`. Use Fluent icons for all UI unless the user explicitly asks for
  another icon set.
