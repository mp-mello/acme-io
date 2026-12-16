---
title: A publishing checklist
description: The small checks that catch most broken sites before they go live.
date: "2026-12-04"
author: Mello
tags:
  - Publishing
  - Checklist
cover_image: /images/layout.svg
---

The platform builds and deploys the site. Your job is to make the output worth shipping.

## Before you publish

1. **Content check**: run `pnpm check:content`. It catches missing section files, duplicate FAQ
   questions, alias collisions, unresolved chips and broken internal links.
2. **Build**: run `npx nuxt generate` and confirm it finishes without prerender errors.
3. **Chat**: open the preview with a real token and ask the five questions you wrote chips for.
   Confirm the tier is L0 or L1, not a fallback.
4. **Pages**: click every menu item. The page overlay should open and close cleanly.
5. **Media**: every image and video should load; no broken thumbnails or missing posters.
6. **Forms**: submit the contact and booking forms once. Confirm the success message.
7. **Legal**: replace the placeholders in the Privacy and Terms pages.
8. **Mobile**: check the pill, composer and page overlay at a narrow width.

## After you publish

- Attach the domain and wait for SSL to show active.
- Check `sitemap.xml`, `llms.txt`, `robots.txt` and `manifest.webmanifest` on the production URL.
- Visit the PWA install prompt on a phone.
- Keep the previous deployment available for rollback.

## When something breaks

Roll back first, then debug in the preview. Most failures are a missing content file, a stale
`site.config.ts` overwritten by the seeder, or an env var that wasn't injected at build time.

More detail on the [Publishing](/publishing) page.
