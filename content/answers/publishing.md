---
id: publishing
question_aliases:
  - "How do I publish?"
  - "how do i publish"
follow_up_chips:
  - "How do answers stay instant?"
  - "Talk to a human"
---

The platform builds and deploys your site; you don't run deploy commands in the repo.

1. Edit your content and config.
2. The platform builds the preview with `npx nuxt generate`.
3. Publish to production; it deploys `.output/public` to Bunny CDN.
4. Roll back to an earlier deployment if needed.

Domains and SSL are managed from the Mello dashboard. The template initializes analytics from build-time keys, so pageviews are tracked automatically. `bunny.jsonc` describes the build and the two Bunny sites; the platform writes it, so you normally don't edit it.

## Actions

- [Read the publishing guide](/publishing) | primary
