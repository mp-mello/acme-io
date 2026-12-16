# Hero gallery

The hero gallery lets a site pick a stock hero layout and tune it from a catalog
instead of writing a component. It has two layers:

| Layer | Lives in | Selected by | Shipped as |
| --- | --- | --- | --- |
| Stock presets | `app/components/hero/presets/` + `shared/hero-presets.ts` | `zones.hero.layout` + `zones.hero.props` | Template code, no per-site files |
| Custom heroes | `app/components/custom/` | `zones.hero.mode: "interactive"` + `zones.hero.component` | One user-owned `.vue` file |

Both are read through the same merge chain:
`site.settings.json` → `site.zones.ts` → catalog defaults. The platform's
Customize panel writes **only** `site.settings.json`; `site.zones.ts` stays the
durable per-site source and is never rewritten.

## Selecting a preset

`zones.hero.layout` is a preset id from `shared/hero-presets.ts`; `zones.hero.props`
holds that preset's knobs. An empty `layout` keeps the stock media hero
(`mode`, `media_url`, `component`, `show_content`). When `mode` is `interactive`,
the custom component wins over a layout.

```json
{
  "schema_version": 1,
  "zones": {
    "hero": {
      "layout": "split",
      "props": {
        "align": "right",
        "image": "/media/lobby.jpg",
        "show_summary": false
      }
    }
  }
}
```

Knob handling is forgiving on purpose: unknown keys, wrong types and select
values outside `options` are dropped (`normalizeHeroPresetProps`), and defaults
from the catalog fill the rest. A stale settings file can never break a site.

`media_url` keeps its own resolution order: explicit `media_url`, then a
`hero.*` file in `public/images/`, then the seeded `theme.background_url`.

## Catalog contract (`shared/hero-presets.ts`)

Metadata only: no Vue imports, safe to read from the build, server routes and the
platform panel. `HERO_PRESET_SCHEMA_VERSION` versions the shape.

```ts
interface HeroPreset {
  id: string;            // stored in zones.hero.layout; never rename a shipped id
  label: string;         // gallery title
  category: HeroPresetCategory;
  description: string;   // one line under the title
  component: string;     // PascalCase file name in app/components/hero/presets/
  thumbnail: string;     // absolute http(s) URL or root-relative repo path; empty = live preview
  props: HeroPresetProp[];
}
```

Each `HeroPresetProp` has a `key`, a `label`, a `type`, a required `default`, and
an optional `description`. Select props also declare `options`.

The knob vocabulary is deliberately small. A new type is a platform change, not
just a template change:

| Type | Control | Value |
| --- | --- | --- |
| `text` | Single-line text | string |
| `url` | Media picker or text | string (repo path or absolute http(s) URL) |
| `urls` | Multi-line text | string, one URL per line |
| `boolean` | Checkbox | boolean |
| `select` | Dropdown | string from `options` |

Categories come from `HERO_PRESET_CATEGORIES` (`centered`, `image`, `split`,
`announcement`, `stats`, `gallery`, `chat`). The panel groups by it and shows the
category label.

## Preview before saving

The panel can preview any stock preset on the real site without writing settings:

```
/?hero_layout=split&hero_props=%7B%22align%22%3A%22right%22%7D
```

`useSiteZones()` reads both params after mount, so the prerendered HTML stays
canonical and hydration matches. An unknown layout is ignored, a malformed
`hero_props` JSON falls back to the defaults, and values are normalized like
saved settings. Only stock presets are previewable this way.

## Preset component contract

Every file in `app/components/hero/presets/` receives three props
(`HeroPresetSurfaceProps`):

| Prop | Meaning |
| --- | --- |
| `media_url` | The resolved hero media (may be empty) |
| `hero_props` | Raw knobs from settings; read them through `useHeroPreset` |
| `show_content` | `false` hides the copy but must keep it in the DOM |

Rules:

1. Call `useHeroPreset("<id>", props)` and destructure what you need:
   `title`, `summary`, `eyebrow`, `prop(key)`, `flag(key)`, `image(key)`,
   `images(key)`, `copy_class`. It applies catalog defaults and normalizes values.
2. Render exactly one `<h1 id="hero-title">`. The hero zone's
   `aria-labelledby="hero-title"` points at it. When `show_content` is false,
   bind `copy_class` on the copy wrapper so the h1 stays for SEO and a11y.
3. Use `HeroVisual` for images (Bunny provider for repo paths, plain `<img>` for
   absolute URLs, gradient fallback).
4. Style with theme tokens (`var(--chat-text)`, `var(--chat-muted)`,
   `var(--brand-primary)`, …), never hardcoded colors. Preset styles live in
   `app/assets/css/hero-presets.css`.
5. Keep it responsive, keyboard accessible and reduced-motion aware.

Presets are imported eagerly (the hero is the LCP element; an async chunk would
hydrate late and flash). Custom heroes are imported lazily because a user
component can be arbitrarily heavy.

## Adding a stock preset

1. Create `app/components/hero/presets/hero-<name>.vue` following the contract.
2. Add one entry to `HERO_PRESETS` in `shared/hero-presets.ts`: unique `id`,
   existing category, PascalCase `component`, and every knob with a default.
3. Add its styles to `app/assets/css/hero-presets.css`.
4. Generate a thumbnail with the dev server running (`pnpm dev`):
   `node scripts/capture-hero-thumbnails.mjs [base-url]` screenshots every
   preset's `.hero-zone` into `public/gallery-thumbs/<id>.webp` (repo-relative
   path in `thumbnail` — the platform resolves it against the site's preview
   zone; animated heroes ship an animated webp/gif instead of a still).
5. Run `pnpm postinstall` (auto-import types), `pnpm test`, `pnpm typecheck`,
   `pnpm check:content` and `npx nuxt generate`.
6. Preview it with `?hero_layout=<id>` before opening the gallery to users.

Never rename a shipped `id` or prop `key`: saved sites reference them. Add a new
preset or prop instead, or migrate in the platform with the schema version.

## Custom heroes

For a one-off hero (a 3D tour, a scroll story), put `app/components/custom/<name>.vue`
in the site repo and set:

```ts
// site.zones.ts or site.settings.json
hero: { mode: "interactive", component: "VillaTourHero" }
```

`app/utils/hero-registry.ts` discovers the file by PascalCase name at build time.
The component receives `media_url` and `hero_props` (underscore prop names are
the repo convention: Vue does not map `media-url` to `media_url`). Template
updates never touch `app/components/custom/`.

## Platform responsibilities

The Mello Sites panel owns the browsing experience, not the rendering:

1. Read the catalog and `HERO_PRESET_SCHEMA_VERSION` from the template version
   the site is on.
2. Render the gallery grouped by category, with thumbnails (or a live preview
   when `thumbnail` is empty) and the knob form generated from `props`.
3. On save, write `zones.hero.layout` and `zones.hero.props` into
   `site.settings.json`. Never write `site.zones.ts` or `site.config.ts`.
4. Preview by loading `?hero_layout=<id>&hero_props=<json>` on the preview
   deployment before committing.
5. Validate with the same rules as `build/validate-settings.ts`: known layout,
   known knob keys, matching types, select values inside `options`.
6. When a template release bumps the catalog, migrate saved settings using the
   schema version instead of renaming ids in place.
