# Theme and accent color

Branding comes from `site.config.ts`; the durable overrides live in `site.style.ts`.

## Color mode (light / dark / system)

`site.style.ts` sets `color_mode`, which defaults to `"system"`:

```ts
export const site_style = {
  variant: "solid",      // surface character: more/less opaque, tighter/looser radii
  density: "comfortable",
  color_mode: "system",  // "system" | "light" | "dark"
  // ...
};
```

- `system` follows the visitor's OS/browser `prefers-color-scheme`. The CSS handles it with a
  media query, so there is no flash and no JavaScript.
- `light` forces a white/light surface; `dark` forces a near-black one.
- `variant` is independent: it controls translucency and radii, while `color_mode` controls the
  palette. Both are applied as `data-` attributes on the `.site-shell` element.
- Palette tokens live in `app/assets/css/chat/color-mode.css`; variant tweaks in `glass.css` and
  `solid.css`. Do not add colors anywhere else.

## Where colors come from

```text
site.config.ts  theme.primary_color / secondary_color   (seeder overwrites)
        │
        ▼
site.style.ts   accent_color / accent_secondary_color    (never overwritten)
        │
        ▼
useSiteConfig() → mergeThemeTokens() → --brand-primary / --brand-secondary CSS variables
        │
        ▼
menu button, send button, chips, hero gradient, theme-color meta, JSON-LD name/description
```

`@mello-sdk/site-shell@0.1.0` provides only `SiteThemeTokens`, `DEFAULT_THEME_TOKENS` and
`mergeThemeTokens()`. It does not set any color itself.

## Change the accent

Edit **`site.style.ts`**:

```ts
export const site_style = {
  variant: "solid",
  density: "comfortable",
  color_mode: "system",
  accent_color: "#E11D48",           // overrides theme.primary_color
  accent_secondary_color: "#BE123C", // overrides theme.secondary_color
  tokens: {},
};
```

Leave them empty (`""`) to keep the seeded `site.config.ts` branding. Empty strings fall back to
the config values, so the seeder's preset still applies when nobody overrides it.

For any other single CSS variable, use `tokens`, e.g. `{ "--chat-radius": "28px" }`, or
`{ "--hero-tint": "0.25" }` to make the hero image overlay stronger.

## Font family

The default typeface is **Inter**, loaded from Google Fonts in `nuxt.config.ts`. The CSS stack lives
in `app/assets/css/main.css` as `--site-font-family` and is applied to `body` and `.site-shell`.

Override it durably in `site.style.ts` with a Google Font family name or a full CSS stack:

```ts
export const site_style = {
  // ...
  font_family: "DM Sans",
};
```

The platform Customize UI writes `style.font_family` into `site.settings.json`, which takes precedence
over `site.style.ts`. A simple Google Font family name gets a matching Google Fonts stylesheet link
added automatically; full CSS stacks pass straight through to `--site-font-family`.

## Why not edit site.config.ts

The platform seeder writes `site.config.ts` (and can regenerate it at publish), so a color edited
there may be reset. `site.style.ts` is never written by the seeder or template updates.

## Agent checklist

When a user asks to change the site color or theme:

1. Color mode: set `color_mode` in `site.style.ts` (leave `system` unless they ask to force one).
2. Accent: set `accent_color` (and optionally `accent_secondary_color`) in `site.style.ts`.
3. Font: set `font_family` in `site.style.ts` (empty keeps Inter).
4. Do not edit `site.config.ts` for a durable change; don't hardcode colors in components.
5. Run `npx nuxt generate` and `pnpm test`.
6. Check contrast: the accent is used as a background with white text (menu button, send button).
   Keep it dark enough for 4.5:1 against `#ffffff`; if not, choose a darker shade. Check both light
   and dark modes.
