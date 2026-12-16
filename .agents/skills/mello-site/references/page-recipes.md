# Page recipes

How the builder agent assembles a site from the catalog. Data first: create content in Mello, compose stock sections, and only write Vue when the catalog cannot express the request.

For a brand-new site, start with [site-setup.md](site-setup.md): five intake questions, then the chat-vs-page triage interview.

## Workflow

1. **Classify the business** and pick a blueprint below (or ask the user).
2. **Collect only the must-haves**: name, what they do, location/contact, 3–6 services or products, hours, brand colors/logo, one real differentiator.
3. **Choose the section list** from `shared/section-catalog.ts`, in page order.
4. **Write content**: one file per section in `content/sections/`, `content/faq.md`, and nested pages in `content/pages/`. Keep the first paragraph as the summary; use `- Title | meta | body | link | image` bullets for cards.
5. **Wire it**: add the section ids to `content_sections` in `site.config.ts` (the seeder overwrites this, so also keep durable choices in `site.zones.ts` if needed), and map routes in `shared/site.ts` when adding a new built-in page.
6. **Chips**: each chip must match a content alias or question exactly (FAQ, answer card, section, article or page).
7. **Validate**: `pnpm check:content` (also runs during `npx nuxt generate`).
8. **Preview and iterate** with the user. Ask for missing media rather than inventing URLs.

## Blueprints

### Local service business (dentist, salon, plumber, clinic)

```
/         hero → services → about_team → testimonials → stats → faq → contact → booking
/about    about_team → testimonials
/works    services → gallery
/contact  contact → booking
```

Ask: services with prices, hours, address, insurance/payment, emergency policy, team photos.
Chips: "Book an appointment", "What services do you offer?", "Office hours", "Do you take insurance?".
Cards: booking form on the booking section; contact form on contact.

### Restaurant

```
/         hero → menu_highlights → gallery → about → reservations → faq → contact
/works    menu_highlights → gallery
/contact  reservations → contact
```

Ask: menu highlights, real hours, address, reservation policy, dietary options, photos.
Chips: "Make a reservation", "View menu", "Hours of operation", "Do you have vegetarian options?".

### Product / SaaS

```
/         hero → features → pricing → testimonials → faq → contact
/pricing  pricing → faq
/works    features → showcase
```

Ask: what it does in one sentence, who it's for, 3–5 features, plans (no invented prices), proof.
Chips: "What does it do?", "View pricing", "Is there a free plan?", "Contact sales".

### Help guide (this template / documentation site)

```
/             hero
/how-it-works how_it_works → faq
/customize    customize
/content      content_answers
/publishing   publishing
/pricing      pricing
/contact      contact
```

Ask: what the guide must explain, audience, product facts, support email.
Chips: "How does it work?", "What can I customize?", "How do answers stay instant?", "How do I publish?", "Talk to a human".

## Data-driven pages

For a page that is just sections, do not create a Vue file. Add `content/pages/<slug>.md`:

```md
---
title: Help center
description: Every question in one place.
sections:
  - faq
  - contact
---

Optional intro copy, rendered above the sections.
```

It renders at `/<slug>` with `PageShell`, the section components in order, real SEO metadata, and it is picked up by the sitemap, `llms.txt` and `agent.json`. Add the route to `menu.pages` in `site.zones.ts` if it should appear in the menu; the validator accepts routes backed by content pages.

Use this for FAQ centers, service overviews, landing pages, and legal pages. Use a real `app/pages/*.vue` file only when the page needs custom layout or logic.

## Choosing a section

Read `shared/section-catalog.ts` for `summary` and `use_when`. Rules of thumb:

- Always: `hero`, `faq`, `contact`.
- Trust: `testimonials`, `stats`, `about_team`, `works`.
- Offer: `services`, `pricing`, `menu_highlights`, `featured_products`.
- Visual proof: `gallery`, `showcase`.
- Action: `booking`, `reservations`, `newsletter`.

Do not use a stat you cannot support, a testimonial nobody said, or a price the user did not confirm.

## When to write a custom component

Only when the request needs structure the catalog cannot express: a villa-tour hero, a 3D scene, a custom comparison tool. Put it in `app/components/custom/`, keep it responsive, keyboard accessible, reduced-motion aware, and theme-token based. For an interactive hero, set `hero.mode: "interactive"` and `hero.component` to its PascalCase name.

## Validation

`pnpm check:content` checks:

- every `content_sections` id is in the catalog and its markdown exists;
- FAQ entries parse and questions are unique;
- answer-card ids and aliases are unique;
- every chip maps to a FAQ question or alias;
- menu page routes exist;
- internal markdown links resolve to a page, section, or public file.
