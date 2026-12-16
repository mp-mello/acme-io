# Publishing

Your site is a static Nuxt app. The platform builds it, deploys it to Bunny CDN, and keeps the
domains and analytics wiring.

## The flow

1. **Edit** content and config in your site repo.
2. **Preview**: the platform builds and deploys the preview zone on your `-preview` Bunny site.
3. **Publish** with the platform's publish action; the production zone goes live.
4. **Roll back** to an earlier deployment if something breaks.

`bunny.jsonc` describes the build (`npx nuxt generate`), the output directory (`.output/public`)
and the two Bunny sites. The platform writes it; you normally don't edit it.

## Domains and SSL

Attach a custom domain from the Mello dashboard. The platform manages DNS verification, the Bunny hostname and SSL certificates. Your `mello.space` subdomain works immediately.

## Analytics

The template initializes `@mello-sdk/analytics` with the build-time analytics key and config id,
so pageviews (including SPA navigations) are tracked automatically. Chat questions, forms and
bookings are not tracked in the browser: the platform records them server-side.

## Build-time values

The chat token, API origin, site URL and analytics ids are injected by the platform at build time.
They are never committed. Without them the site still builds and shows a "chat unavailable" state;
the chat works fully once the platform provides them.

## Keep your customizations

Template updates only change core files. `site.style.ts`, `site.zones.ts`, your content in Mello and
`app/components/custom/` are yours. Choosing "keep mine" during an update skips the version bump
and leaves them untouched.
