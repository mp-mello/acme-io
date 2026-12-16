# Customize

Almost everything about the look and feel is data in three files, with a safe place for code
when you need it.

## The three config files

- site.config.ts | Seeded | Name, description, logo, colors, background, persona, page set and suggestion chips. The platform seeder can overwrite this file.
- site.style.ts | Durable | Chat style (`glass` or `solid`), density, color mode (`system`, `light`, `dark`), accent color overrides and raw CSS tokens.
- site.zones.ts | Durable | Hero mode and media, interactive hero component, menu zones, and chat feature flags.

Put anything you want to keep through a publish in `site.style.ts` or `site.zones.ts`.

## Branding

- Logo, primary and secondary colors, and the hero background live in `site.config.ts`.
- Accent overrides live in `site.style.ts` (`accent_color`, `accent_secondary_color`).
- Color mode defaults to `system`, so the visitor's own light or dark preference wins.

## Hero modes

`solid`, `gradient`, `image`, `video`, `scroll-frames` and `interactive`.

For an interactive hero, build a Vue component in `app/components/custom/` and name it in
`site.zones.ts` `hero.component` (PascalCase of the file). The component fills the hero surface
and owns the visible copy; the stock `h1` stays in the DOM for SEO.

## Menu zones

The top pill has four zones: logo (required), nav links (optional), CTA (optional) and the menu
button (required). The menu button opens a drawer with pinned pages, recent conversations,
prompts, actions and pages. Configure the content zones in `site.zones.ts`.

## Chat styles

`glass` gives frosted translucent surfaces; `solid` gives more opaque surfaces with tighter
radii. Both render the same zones and follow the light/dark color mode.

## Custom components

Create them in `app/components/custom/`. Nuxt auto-imports them, template updates never touch that
folder, and `import.meta.glob` makes them available to the interactive hero registry.
