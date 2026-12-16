---
title: Customizing your site
description: Where to change branding, colors, the hero, the menu and the chat style.
date: "2026-12-06"
author: Mello
tags:
  - Customize
  - Design
cover_image: /images/glass.svg
---

You can change almost everything without touching a component. Start with data, then compose,
then write code.

## Three files do most of the work

- **`site.config.ts`**: name, description, logo, primary and secondary colors, background,
  persona, page set and suggestion chips. The platform seeder can overwrite it.
- **`site.style.ts`**: chat style, density, color mode (`system`, `light`, `dark`), accent overrides
  and raw CSS tokens. It survives updates.
- **`site.zones.ts`**: hero mode and media, interactive hero component, menu zones and reserved chat
  features. It survives updates.

Put anything you want to keep through a publish in the last two.

## Branding

Replace `public/logo.svg` with the user's logo and run `pnpm icons`. That updates the menu pill
logo, the browser icon, the Apple touch icon and the PWA icons in one step.

Accent colors: set `accent_color` in `site.style.ts` if the seeded color isn't right. Leave it empty
to keep `site.config.ts` branding.

## Hero

Six modes: solid, gradient, image, video, scroll-frames and interactive. Media lives in
`public/images` as `hero.*`. For an interactive hero, build a component in
`app/components/custom/` and name it in `hero.component`.

## Menu and chat

The pill has logo, nav, CTA and menu zones. The drawer has pinned, recent, prompts, actions and
articles. The chat is a popover above a one-line Token Input. All of it is configured from
`site.zones.ts` and `site.style.ts`.

Read the [Customize](/customize) page for the current field list.
