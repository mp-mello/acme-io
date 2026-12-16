# Hero zone

The hero is the full-viewport canvas behind every page. This file tells you (and any agent) how to
change it without touching components.

## Convention: one file named `hero.*`

Put the asset in `public/images/` and name it `hero` plus its extension:

```
public/
└── images/
    ├── hero.webp           # the site's hero background (this file wins)
    ├── hero.jpg            # optional fallback, used only if hero.webp is absent
    └── ...
```

Accepted extensions, in priority order when several `hero.*` files exist:

`webp` > `avif` > `jpg` > `jpeg` > `png` > `svg` > `mp4` > `webm`

`modules/site-media.ts` scans `public/images/` at build time and exposes the winning file as
`#site-media`. `useSiteZones()` uses it when `hero.media_url` is empty, so **dropping the file in is
the whole change**:

- To change the background, replace `public/images/hero.webp` (or add it; it outranks `hero.jpg`).
- Keep exactly one asset unless you deliberately want a fallback; the priority list decides.
- Delete older formats once the new one is in place, to avoid shipping unused bytes.

Recommended specs:

| Kind | Format | Size | Notes |
| --- | --- | --- | --- |
| Photo | **webp** (avif also accepted) | 1920×1080, quality ~80, under ~200 KB | Webp is the safest modern default; avif is smaller but slower to encode. |
| Video | mp4 (H.264) or webm | 1920×1080, short loop, a few MB max | Set `mode: "video"`. |

SVGs get degenerate `1w/2w` srcset entries from `@nuxt/image`, so don't use one as a photo.

## Where to configure it

Edit **`site.zones.ts`**:

```ts
export const site_zones = {
  hero: {
    // "solid" | "gradient" | "image" | "video" | "scroll-frames" | "interactive"
    mode: "image",
    media_url: "",          // empty = auto-pick hero.* from public/images
    component: "",          // interactive mode: app/components/custom/<PascalCase>.vue
    layout: "",             // stock gallery preset id, e.g. "split" (see hero-gallery.md)
    props: {},              // knobs for that preset
  },
  // ...
};
```

- `media_url` set explicitly **overrides** the discovered `hero.*` file (a Bunny URL works too).
- `mode` decides how the asset renders: `image` for pictures, `video` for mp4/webm,
  `interactive` for a custom component.
- Never set the background in `site.config.ts`: **the platform seeder overwrites that file**.
  `site.zones.ts` is never overwritten. (`useSiteZones()` falls back to
  `theme.background_url` only when neither `media_url` nor a `hero.*` file exists.)

## Modes

| `mode` | What renders | Needs media |
| --- | --- | --- |
| `solid` | Theme primary color | no |
| `gradient` | Primary → secondary gradient | no |
| `image` | `<NuxtImg>` cover image | yes |
| `video` | Muted, looping, inline video | yes |
| `scroll-frames` | Currently the media as a still; reserved for scroll-driven frames | yes |
| `interactive` | A custom Vue component, full-bleed | no (component) |

`image`, `video`, `scroll-frames` and `interactive` switch the stock copy to white. `video` and
`scroll-frames` do not autoplay when the visitor prefers reduced motion. If the asset is missing,
the theme gradient underneath still shows.

The image renders at a fixed 1920×1080 with `densities="1x"` (Bunny serves the resized variant).
Keep the width/height props if you touch `hero-zone.vue`. The exact optimized URL is preloaded in
the head and the hero paints a dark canvas (not the brand gradient) while the image decodes, so a
refresh doesn't flash the primary color. The gradient only returns if the asset is missing or fails.

## Interactive hero

`mode: "interactive"` renders the component named by `hero.component`. This is how a
prompt-built experience (a villa tour, a 3D scene, a scroll story) plugs in:

1. Create the component in **`app/components/custom/`** (never in the shell package), named in
   PascalCase after its file, e.g. `app/components/custom/villa-tour-hero.vue` → `VillaTourHero`.
2. Set `hero.mode: "interactive"` and `hero.component: "VillaTourHero"` in `site.zones.ts`.
3. The component receives one optional prop, `media_url`, and may use `useSiteConfig()`,
   `useSiteContent()` or `useSiteZones()` for copy, theme and media.
4. It fills the whole hero surface. The stock `h1`/summary stay in the DOM but are visually hidden,
   so the component owns the visible hero content (keep an `h1` in it for SEO).
5. `app/utils/hero-registry.ts` discovers every `app/components/custom/*.vue` at build time, so no
   registry edit is needed.

There is intentionally no stock interactive hero: it is user-built. If the named component does
not exist, the hero shows only its background.

## Gallery presets

`hero.layout` (a preset id) and `hero.props` (its knobs) pick a stock hero layout from the
gallery catalog in `shared/hero-presets.ts`. Presets live in `app/components/hero/presets/` and
render their own copy and h1. An empty `layout` keeps the media hero above; `interactive` wins
when both are set.

The platform's Customize panel browses the catalog and writes the selection to
`site.settings.json`; `?hero_layout=<id>&hero_props=<json>` previews a preset on the site without
saving. Full contract, knob types, component rules and the add-a-preset checklist:
`hero-gallery.md`.

## Copy and prompts

- Title and summary come from `content/sections/hero.md` (`# Heading` + first paragraph).
- Suggestion chips are rendered in the chat composer bottom toolbar (one at a time, while the
  thread is empty), not the hero. They come from `suggested_chips` in `site.config.ts`.

## Agent checklist

When a user asks to "add a background image" or "use a video background":

1. Name the asset `hero.<ext>` and put it in `public/images/` (prefer webp for photos).
2. Leave `hero.media_url` empty, and set `hero.mode` to `image` or `video` in `site.zones.ts`.
3. Remove superseded `hero.*` files so the priority order isn't surprising.
4. Run `npx nuxt generate` and confirm the route HTML contains `hero-zone__media` with the asset.
5. Run `pnpm test`; the hero test asserts the resolved media is `/images/hero.<ext>`.
6. Never edit `hero-zone.vue` for a media change; wrap it from `app/components/custom/` first if
   layout changes are really needed.

When a user asks for an "interactive hero" or a prompt-built hero experience:

1. Build the component in `app/components/custom/` (see the ui-sdk skill for UI behavior).
2. Set `hero.mode: "interactive"` and `hero.component` to its PascalCase name.
3. Keep it responsive, keyboard accessible and reduced-motion aware; use theme tokens, not
   hardcoded colors.
4. Run `npx nuxt generate`, open the site and confirm the component renders full-bleed.

