# PWA and icons

The template is installable out of the box: a web manifest, icons, and a minimal service worker.

## Logo is the source of truth

`public/logo.svg` is the brand mark. It is used everywhere:

- The menu pill logo, through `theme.logo_url` in `site.config.ts` (`/logo.svg`).
- The browser tab icon (`favicon.ico`, plus the SVG icon).
- The iOS home-screen icon (`apple-touch-icon-180x180.png`).
- The PWA icons in the manifest.

To rebrand, replace `public/logo.svg` (preferred; square, 512×512 or larger) and run:

```bash
pnpm icons
```

That runs `pwa-assets-generator --preset minimal public/logo.svg` and rewrites:

```
public/favicon.ico
public/pwa-64x64.png
public/pwa-192x192.png
public/pwa-512x512.png
public/maskable-icon-512x512.png
public/apple-touch-icon-180x180.png
```

If you only have a PNG, save it as `public/logo.png`, run
`npx pwa-assets-generator --preset minimal public/logo.png`, and point `theme.logo_url` at it.
Keep the generated file names: the manifest and `<head>` links reference them.

## Manifest

`server/routes/manifest.webmanifest.ts` generates the manifest at build time from
`site.config.ts` (name, description, theme color). It is prerendered to
`/manifest.webmanifest`. Do not add a static `public/manifest.*`: it would go stale when the
seeder changes the site name.

`nuxt.config.ts` links the manifest and icons; `app.vue` sets the theme-color and Apple web-app
meta tags.

## Service worker

`public/sw.js` is intentionally minimal: install/activate plus an empty fetch handler. That is
enough for installability in Chromium, but it does **not** cache anything, so there is no offline
mode yet. `app/plugins/pwa.client.ts` registers it in production builds only (a service worker in
dev fights HMR).

If offline support is requested later, add a versioned precache strategy (or adopt Workbox) inside
`sw.js`, bump the cache name, and test that a stale deploy cannot serve old HTML forever.

## Agent checklist

When a user provides a logo:

1. Put the square source at `public/logo.svg` (or `logo.png`).
2. Run `pnpm icons`.
3. Ensure `site.config.ts` `theme.logo_url` points at the source file.
4. Run `npx nuxt generate`.
5. Verify `/manifest.webmanifest` returns 200, every icon URL returns 200, and `sw.js` is in
   `.output/public`.
