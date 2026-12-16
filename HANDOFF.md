# Mello Sites — Site Template Build Handoff

> **Partly superseded.** The platform has since added repo-authored pages
> (`content/pages/<path>.md`), MDC rendering, nested routes and Bunny-hosted media. The repository
> is the source of truth for content; `AGENTS.md` carries the current contract.

Paste this document into a fresh conversation to build the `mp-mello/site-template` repository.
It contains everything the new conversation needs: context, the exact file contract, runtime
integration points, and the agent-development setup.

---

## 1. Mission

Build **`mp-mello/site-template`** — the one core GitHub template repo that every Mello Sites
website is generated from. When a Mello user creates a site, the platform calls GitHub's
"generate from template" API (`POST /repos/mp-mello/site-template/generate`), seeds the new
repo with preset branding/content, builds it with `npx nuxt generate`, and deploys the output
to Bunny CDN.

Design philosophy: **chat-first website** — a chat workspace shell (sidebar, thread, composer,
suggestion chips) is the primary interface, with prerendered content pages behind it for SEO.
Aesthetic: **Apple Vision Pro glass** (frosted translucent panels, large radii, depth). Look at
https://chatfolio.framer.ai for the interaction model (sidebar with pinned pages, chat thread,
rich cards in responses, `@`-mentions, profile card).

Everything is driven by one config file + markdown content. Branding is deliberately limited:
**logo, colors, background** — no per-site layout divergence. "Industry templates" are data
presets, not separate repos.

## 2. Platform state (what already exists — do NOT rebuild)

The Mello platform (this monorepo, `openspec/changes/mello-sites/`) already implements:

- **Create pipeline**: GitHub generate-from-template → seeds files (below) → Bunny preview +
  production zones → `Site` Mongo record → analytics config → site agent → preview deploy.
- **Visitor chat API**: `POST /v1/sites/:token/chat` — public, pre-auth. Body:
  `{ question, visitor_id, command?, page_url? }`. Returns:
  `{ answer, cards[], follow_up_chips[], tier: 'L0'|'L1'|'L2'|'fallback', intent, tokens, cost_usd, stream_cosmetic }`.
  `cards[]` items: `{ kind: 'answer_card'|'link'|'booking_form'|'contact_form', title?, body_markdown?, media_refs?, actions? }`.
- **Runtime widget script**: `GET /v1/sites/:token/widget.js` (ETag, 1h cache) — exposes
  `window.MelloSite = { ask(question, command?), visitor_id(), site_token }`.
- **Form submissions**: `POST /v1/sites/:token/submissions/:form_id` — body `{ visitor_id, fields: {name: value}, page_url? }`.
- **Agent tools** (the Mello Code agent uses these inside site repos): `create_site`, `update_site_theme`,
  `deploy_site`, `publish_site`, `rollback_site`, `get_site_status`, `attach_domain`, `export_site`,
  `add_site_asset`, `upsert_answer_card`, `analytics_schema`, `query_analytics`.
- **Seeder output** (written into every generated repo — the template must READ these files):
  `site.config.ts`, `bunny.jsonc`, `content/faq.md`, `content/sections/{hero,about,contact}.md`,
  `content/answers/<card_id>.md` (at publish).

**Standalone rule**: the template repo must NOT import `@mello/shared` or any monorepo package.
It depends only on public npm packages: `@mello-sdk/site-shell` (0.1.0, MIT — **NOTE: first npm
publication may be in review; if `npm view @mello-sdk/site-shell` 404s or install fails, use a
temporary local dependency — copy `packages/site-shell` from the monorepo into the template as
`vendor/site-shell/` and set `"@mello/site-shell-dep": "file:./vendor/site-shell"` style local
override, then switch to the registry version once review clears**), `@ui-sdk/core` +
`@ui-sdk/vue` (0.1.0-beta.14), `ai-sdk` optional, `@nuxt/image`, Tailwind.

## 3. Agent development inside site repos (answers to three design questions)

**Q: Does the template need an agent instructions file? — YES, two of them.**

1. **`AGENTS.md`** (repo root) — the primary contract any coding agent reads. Contents:
   - Project map: what lives where (`site.config.ts` = branding/persona/chips; `content/*.md` =
     all copy; `app/components/` = UI; `app/pages/` = prerendered routes).
   - **Customization hierarchy** (critical — this protects template updates):
     1. Prefer `site.config.ts` and `content/*.md` edits (always safe, never conflicts).
     2. Prefer composing existing stock components in `app/pages/`.
     3. New components go in `app/components/custom/` (see below).
     4. Never edit `node_modules/@mello-sdk/site-shell` — it's a versioned dependency; override by
        wrapping its components, not forking them.
   - Commands: `pnpm install`, `npx nuxt generate` (build), `npx nuxt dev` (local), deploy via the
     platform (`deploy_site` tool) — **never** run `bunny` CLI in the repo; credentials live on
     the platform, not in the repo.
   - Content formats: FAQ = `## Question` H2 + body (exact format, parser contract); answer cards
     = frontmatter with `question_aliases` list; sections = plain markdown.
   - Do not commit `.env`; the chat token is injected at build time by the platform.

2. **`.agents/skills/mello-site/SKILL.md`** — site-specific skill: the component inventory, how to
   add a page, how answer cards surface in chat, how to test locally against the live chat API
   (`window.MelloSite.ask` from the widget script, or direct `POST /v1/sites/:token/chat`).

**Q: Should the ui-sdk agent skill be installed? — YES, vendor it.**

Copy the platform's `.agents/skills/ui-sdk/SKILL.md` (+ its `references/` folder) into the
template at `.agents/skills/ui-sdk/`. It teaches agents to build with `@ui-sdk/vue` parts
(import from entry points, style from state, name every control). This ships with every
generated repo, so agents developing inside user sites get it for free. Also usable by
non-Mello agents (Claude Code etc. read repo-level skill files).

**Q: Can users create custom components in their cloned repo? — YES, by design.**

Because the shell ships as the `@mello-sdk/site-shell` **npm package** (not in-repo code), user
custom components are structurally safe from template updates:

- Users/agents create components in **`app/components/custom/`** (enforce this convention in
  AGENTS.md — template updates never touch that folder).
- Custom components consume theme via the shell's exports (`mergeThemeTokens`, token values),
  never hardcoded colors.
- Nuxt auto-import makes new components available to pages immediately.
- Template update = bump `@mello-sdk/site-shell` version in `package.json` + redeploy. Custom
  components and content are untouched. "Keep mine" skips the bump.
- Exporting the site (portability) vendors the shell into `vendor/site-shell/` — custom
  components keep working.

## 4. Required files (the exact contract)

```
mp-mello/site-template/
│   # Nuxt 4 default structure: app-scoped dirs live under app/,
│   # root-level dirs (content/, server/, public/, modules/) stay at the root.
├── AGENTS.md
├── .agents/skills/ui-sdk/SKILL.md        # vendored from the platform repo
├── .agents/skills/mello-site/SKILL.md    # site conventions skill
├── package.json                          # nuxt 4 (latest 4.x), tailwind 4, @mello-sdk/site-shell, @ui-sdk/*
├── nuxt.config.ts
├── site.config.ts                        # branding/persona — seeder OVERWRITES this
├── bunny.jsonc                           # deploy config — seeder OVERWRITES this
├── content/
│   ├── faq.md                            # ## Question + answer body (parser contract!)
│   ├── sections/
│   │   ├── hero.md
│   │   ├── about.md
│   │   └── contact.md
│   └── answers/                          # compiled answer cards land here at publish
│       └── example.md
├── app/
│   ├── assets/css/main.css               # Tailwind 4 CSS-first theme
│   ├── components/
│   │   ├── custom/.gitkeep               # user components live here — never touched by updates
│   │   ├── chat/
│   │   │   ├── chat-shell.vue            # sidebar + thread + composer layout
│   │   │   ├── chat-sidebar.vue          # pinned pages, recent chats, profile card
│   │   │   ├── chat-thread.vue           # message list, rich cards, cosmetic streaming
│   │   │   ├── chat-composer.vue         # input, @-mentions, suggestion chips
│   │   │   ├── chat-card.vue             # renders a SiteContentCard
│   │   │   └── media-answer-card.vue     # thumbnail → click-to-load youtube-nocookie modal
│   │   ├── sections/
│   │   │   ├── section-hero.vue
│   │   │   ├── section-pricing.vue
│   │   │   ├── section-faq.vue
│   │   │   ├── section-services.vue
│   │   │   ├── section-gallery.vue
│   │   │   ├── section-stats.vue
│   │   │   ├── section-works.vue
│   │   │   └── section-contact.vue
│   │   └── ui/                           # small shared pieces (glass panel, chip, avatar)
│   ├── pages/
│   │   ├── index.vue                     # chat workspace (the primary surface)
│   │   ├── about.vue
│   │   ├── works.vue
│   │   ├── pricing.vue
│   │   └── contact.vue
│   └── composables/
│       ├── use-site-config.ts            # typed accessor for site.config.ts
│       ├── use-site-chat.ts              # calls window.MelloSite.ask / the chat API
│       └── use-cosmetic-stream.ts        # typewriter effect for L0/L1 answers
├── modules/
│   └── site-content.ts                   # build-time markdown compiler (gray-matter + markdown-it)
├── server/
│   └── routes/
│       ├── sitemap.xml.ts
│       └── llms.txt.ts
├── public/
│   ├── robots.txt
│   └── .well-known/agent.json            # generated or static placeholder
```

### `site.config.ts` — the seeder writes EXACTLY this shape (read it, don't fight it)

```ts
export const site_config = {
  name: "Acme Dental",
  description: "A chat-first website built with Mello",
  theme: {
    primary_color: "#0EA5E9",
    secondary_color: "#0284C7",
    background_url: "dental_office_tour.mp4",   // image or video (Bunny Stream URL)
    logo_url: "",
  },
  content_sections: ["hero","services","about_team","testimonials","faq","contact","booking"],
  agent_persona: "You are a friendly dental office assistant...",
  suggested_chips: ["Book an appointment","What services do you offer?","Office hours","Insurance information"],
};
export default site_config;
```

### `content/faq.md` — parser contract (exact)

```md
# Frequently Asked Questions

## What are your hours?

We are open Monday to Friday, 9am to 5pm.

## Do you take insurance?

Yes — we accept most major providers.
```

Each `## H2` is one question; everything until the next `##` is the answer. The platform builds
its answer index from the site's content, so keep the format exact.

### Compiled answer cards (`content/answers/<id>.md`)

```md
---
id: sacard_xxx
question_aliases:
  - "what are your hours"
  - "office hours"
follow_up_chips:
  - "Book an appointment"
---

Answer body markdown.

## Media

- https://img.youtube.com/vi/.../maxresdefault.jpg

## Actions

- [Book now](/contact)
```

### `bunny.jsonc` — seeder writes this shape

```jsonc
{
  "sites": {
    "my-site": {
      "name": "my-site",
      "build": "npx nuxt generate",
      "dir": ".output/public",
      "framework": "nuxt",
      "spa": true
    },
    "my-site-preview": { "name": "my-site-preview", "...": "same" }
  }
}
```

## 5. nuxt.config.ts requirements

- **Static**: `nitro: { preset: 'static' }` (or `ssr: false` + full prerender via `nuxt generate`).
  Output must land in `.output/public`.
- **Prerender** all content routes: `nitro.prerender.routes` derived from `site_config.content_sections`.
- **CSP**: `frame-src https://www.youtube-nocookie.com` (media modal embeds). No other frames in
  production; in dev `'self'` is added so Nuxt DevTools' same-origin iframe panels load.
- **Nuxt Image** with the Bunny provider (`baseURL: "/"`) so images get edge-resized `srcset`
  via Bunny Optimizer — ship one asset size, let the CDN do the rest.
- **Analytics is the template's responsibility for browser pageviews**: bundle `@mello-sdk/analytics` and initialize it in a Nuxt client plugin with `apiKey` + `configId` from the build-time env vars the platform passes (`MELLO_ANALYTICS_KEY`, `MELLO_ANALYTICS_CONFIG_ID`), with `crossSubdomain: true`. Do **not** build a `<script src=.../v1/analytics/script>` tag — that endpoint is for legacy embeds. The SDK auto-tracks pageviews (including SPA navigations) and exposes `getAnonymousId()` — **use that exact id as the `visitor_id` passed to the chat API** so pageviews and chat questions stitch to the same visitor. Do NOT client-side track chat questions, form submissions, or bookings: the platform already posts those server-side with `site_id`; double-tracking would corrupt counts. Degrade gracefully to "analytics disabled" if the env vars are absent.

## 6. Runtime chat integration

The chat is a client of the platform API. Two layers:

1. **Widget script** (preferred): `<script src="{API_ORIGIN}/v1/sites/{token}/widget.js">` —
   exposes `window.MelloSite.ask(question, command?)` returning the full response object.
   `API_ORIGIN` + `token` are injected at build time by the platform (see open items).
2. **Direct**: `POST {API_ORIGIN}/v1/sites/{token}/chat` with
   `{ question, visitor_id, command?, page_url? }`.

Client behavior:
- `visitor_id`: use the analytics SDK's `getAnonymousId()` (see §5) so pageviews and chat
  events share one identity. Fall back to `MelloSite.visitor_id()` / a stable `localStorage`
  id only when analytics is unavailable.
- **Cosmetic streaming**: when `stream_cosmetic === true`, type the `answer` out character-by-character
  (~15-30ms/char) — it looks like a live LLM stream and costs zero tokens. `L2` answers arrive already
  complete (no animation needed, they really were generated).
- Render `cards[]` with `chat-card.vue`; `answer_card` renders `body_markdown` + media;
  `booking_form`/`contact_form` render inline forms that POST to the submissions endpoint
  (`form_id`: `booking` / `contact`).
- `follow_up_chips[]` render as clickable chips that call `ask(chip, chip)` (the `command` arg
  makes the next answer deterministic — chips are the zero-token path, always use them).
- **@-mentions**: typing `@` lists content sections/pages; selecting one calls
  `ask(sectionName, sectionName)` — the server resolves it deterministically.
- Record nothing locally; the platform stores the transcript and fires analytics/signals server-side.

## 7. Pages (prerendered, SEO)

Each `content_sections` entry maps to a prerendered route rendered from the stock section
components reading `content/sections/*.md` (markdown → HTML at build, no client MD parser needed —
use `@nuxt/content` or build-time markdown compilation). Requirements:

- Real `<h1>`/`<h2>` semantics, meta title/description from `site.config.ts` + section content.
- JSON-LD `LocalBusiness`/schema from config (name, description, logo, background) — sites are
  local businesses; structured data is the AEO/Google pitch.
- `sitemap.xml` + `llms.txt` generated at build listing all routes + content summaries.
- Same visual language as the chat surface — the sidebar "Pinned" links navigate to these routes;
  chat answers about a section render the SAME component inline (one content model, two renderers).

## 8. Build-time injection (platform side — open item)

The chat token + API origin must reach the build. Direction: the platform passes
`bunny sites deploy --build --env MELLO_SITE_TOKEN=... --env MELLO_API_ORIGIN=...` (the Bunny CLI
supports `--env`), and the template reads `import.meta.env.MELLO_SITE_TOKEN`. Fallback if absent:
build with a placeholder and fail gracefully in the chat composable with a visible "chat
unavailable" state. **Tell the platform conversation to implement the `--env` pass-through in
`apps/api/src/services/sites/bunny-cli.ts deployBunnySite()`** — it's a small change, listed here
so the template can rely on the contract.

## 9. What must NOT be in the repo

- No secrets: no Bunny keys, no GitHub tokens, no chat tokens committed (token arrives at build).
- No `@mello/shared` or monorepo imports (standalone portability).
- No analytics/vendor JS bundles for chat — the runtime widget script is the carrier so updates
  flow without rebuilds.
- No deploy tooling — deploys run through the platform's `deploy_site` tool, never local CLI creds.

## 10. Verification checklist (before declaring the template done)

1. `npx nuxt generate` produces `.output/public` with `index.html` + all section routes + sitemap.
2. Serve locally; sidebar chips render; composer accepts text; `@` opens the mention list.
3. With a real token: chat answers render with cosmetic streaming; cards render; follow-up chips
   fire deterministic follow-ups (verify `tier: 'L0'` in the response).
4. Media card: thumbnail → click opens modal with `youtube-nocookie` iframe; Shorts variant is 9:16.
5. Forms POST to `/v1/sites/:token/submissions/:form_id` and show the success message.
6. Lighthouse: accessibility ≥ 90 (keyboard nav through chat, named controls), performance green
   with the video background (poster-first, `prefers-reduced-motion` respected).
7. `git archive` / GitHub "generate from template" round-trip: fresh repo builds green.

## 11. Suggested build order for the new conversation

1. Scaffold Nuxt + Tailwind + deps; `nitro static` preset green.
2. `site.config.ts` reader + theme token system (glass panel primitives).
3. Chat workspace shell (sidebar, thread, composer, chips) with mocked responses.
4. Wire `use-site-chat.ts` to the real API (direct fetch first, widget script second).
5. Section components + prerendered pages reading `content/sections/*.md`.
6. FAQ + answer-card renderers matching the parser contracts exactly.
7. MediaAnswerCard + modal + CSP.
8. sitemap/llms.txt/agent.json generation.
9. AGENTS.md + both skills; custom-component folder convention.
10. Lighthouse + prerender verification; bunny.jsonc sanity check.
