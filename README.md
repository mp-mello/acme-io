# Mello Site Template

The Nuxt 4 template every Mello Sites website is generated from. A chat-first website: a chat workspace with a permanent input, a full-viewport hero, a top menu pill, and prerendered content pages behind a page overlay.

## Quick start

```bash
pnpm install
pnpm dev          # http://localhost:3000
```

Append `?chat=mock` to exercise the chat UI with deterministic responses and no API token.

```bash
pnpm generate     # static output in .output/public
pnpm test         # vitest, Nuxt environment (includes axe accessibility checks)
pnpm typecheck    # vue-tsc across app/server/shared/node
pnpm check:content # validate sections, FAQ, aliases, chips, routes, links
pnpm lighthouse   # Lighthouse CI against the built site (needs Chrome)
pnpm icons        # regenerate favicon/PWA icons from public/logo.svg
```

Node `^22.21 || ^24.11 || >=26` is required (see `.nvmrc`).

## What's where

| Path | Purpose |
| --- | --- |
| `site.config.ts` | Branding, persona, chips, page set. The platform seeder overwrites this. |
| `site.style.ts` | Chat style, density, color mode, accent overrides. Never seeded. |
| `site.zones.ts` | Hero mode/media/component, menu zones, chat feature flags. Never seeded. |
| `content/` | Authored content: nested pages, sections, FAQ, answer cards, articles, forms. |
| `app/components/zones/` | Hero, menu, page overlay and chat zones. |
| `app/components/chat/` | Chat thread, composer, cards, forms, media modal. |
| `app/components/sections/` | Stock section components and the catalog-backed renderer. |
| `app/components/custom/` | Your components. Template updates never touch this folder. |
| `shared/section-catalog.ts` | Section inventory the renderer and validator use. |
| `modules/` | Build-time content compiler and hero media discovery. |
| `server/routes/` | sitemap.xml, llms.txt, manifest.webmanifest, agent.json. |

## Configuration

Everything is driven by config and markdown content. Start with:

- `site.config.ts` for name, description, logo, colors and chips.
- `site.style.ts` for light/dark/system mode, chat style and accent color.
- `site.zones.ts` for hero mode, menu zones and reserved chat features.
- `site.settings.json` for platform-managed overrides (identity, style, zones). It is written by the Mello Customize UI; treat it as read-only in the repo.
- `content/` for copy, FAQ and answers. `content/pages/<path>.md` creates a page at `/<path>`, with optional MDC components.

The agent-facing contract is `AGENTS.md`; task recipes live in `.agents/skills/mello-site/references/`.

## Deployment

The platform builds with `npx nuxt generate` and deploys `.output/public` to Bunny CDN. `bunny.jsonc` and `.github/workflows/bunny-sites.yml` are written by the platform; do not modify them in a generated site. Do not run the Bunny CLI here or commit credentials; `MELLO_SITE_TOKEN`, `MELLO_API_ORIGIN`, `MELLO_SITE_URL`, `MELLO_ANALYTICS_KEY` and `MELLO_ANALYTICS_CONFIG_ID` arrive at build time (see `.env.example`).

## Content validation

`pnpm check:content` (also run during `npx nuxt generate`) checks that every configured section is cataloged and has markdown, FAQ and answer aliases are unique, chips resolve against any content type, menu routes exist, and internal links point somewhere real.
