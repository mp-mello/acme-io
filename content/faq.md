# Frequently Asked Questions

<!-- Authored markdown. One question per "## " heading. Everything until the next heading is the answer. -->

## How does the site answer questions?

It walks a cascade, cheapest first: L0 matches your content instantly, L1 uses a free model to classify intent, and L2 runs a capped knowledge answer only when your plan and limits allow it. If nothing is available, it returns a deterministic fallback card.

## What are L0, L1 and L2?

L0 is the zero-token path: commands, exact content matches, semantic matches and cache hits. L1 is a free intent router. L2 is a paid, capped retrieval answer over your site knowledge.

## How can I get answers for free?

Write a complete FAQ and answer-card set, and make suggestion chips match an alias or question exactly. Chips and mentions send the text as a command, which resolves directly at L0.

## What can I customize?

Branding (logo, colors, background), color mode, hero mode and media, the menu pill and drawer zones, chat style, page copy and custom Vue components. See the Customize page for where each setting lives.

## Where do I change my logo and colors?

In `site.config.ts` under `theme`. Accent overrides that survive a publish go in `site.style.ts`.

## Can I change the light or dark theme?

Yes. `site.style.ts` `color_mode` accepts `system`, `light` or `dark`. The default follows the visitor's own preference.

## How do I add a background image or video?

Put the file in `public/images/` named `hero.<ext>` and set `hero.mode` to `image` or `video` in `site.zones.ts`. Webp is preferred for photos.

## How do I write FAQ entries?

Use one `## Question` heading per entry and put the answer below it, before the next heading. Do not add other heading levels inside an answer.

## How do answer cards work?

Each markdown file in `content/answers/` has frontmatter with an id, question aliases and follow-up chips, then a body, plus optional `## Media` and `## Actions` sections. The platform compiles them into the chat index.

## How do I publish my site?

Use the platform's publish action. It builds with `npx nuxt generate` and deploys `.output/public` to Bunny CDN. A preview deployment happens first, and you can roll back.

## How do I connect a domain?

Attach it from the Mello dashboard. The platform handles DNS verification and SSL. Your mello.space subdomain works without any setup.

## Does the chat cost me tokens?

Only L2 answers do. Chips, mentions, content matches and L1 classification do not.

## What happens when I reach my AI cap?

The site stops calling paid models and returns deterministic fallback answers with your contact card. The cap is per site and adjustable.

## Can I talk to a human?

Human handoff in chat is rolling out on the platform. Until it is enabled for your site, use the contact form on the Get help page; it reaches the team without AI.

## Does the site support voice calls?

Not yet. Voice is planned for a later platform release and is not part of this template.

## Is my conversation stored?

The platform stores transcripts for the site owner. The visitor's browser only keeps a recent-conversation list so they can reopen a thread; nothing else is recorded locally.

## What happens when the template updates?

Core files update, but `site.style.ts`, `site.zones.ts`, `content/` and `app/components/custom/` are yours and are preserved. You can also choose to keep your version during an update.

## Can I add my own interactive hero?

Yes. Build a component in `app/components/custom/`, set `hero.mode` to `interactive` and point `hero.component` at its PascalCase name. See the Customize page.

## Where can I read longer guides?

The [Articles](/articles) page collects step-by-step guides for content, customization and publishing, and the menu lists them too.
