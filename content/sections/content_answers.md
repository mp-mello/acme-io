# Content & answers

Everything the site and the chat know comes from markdown in `content/`. Media stays on Bunny:
images are pull-zone URLs, not repo files.

## `content/pages/<path>.md`

Free pages. The path becomes the route (`guides/how-to.md` → `/guides/how-to`, max depth 5).
Frontmatter:

- `title` and `description` (required).
- `nav` (default true unless hidden), `nav_label`, `order`, `hidden`.
- `data`: an object keyed by MDC component name.

The body is MDC. `::section-pricing` renders the matching component from
`app/components/content/`, and the component reads `data.pricing` with `usePageData()`.

```md
---
title: How to use chat
description: Asking questions
data:
  pricing:
    items:
      - name: Landing page
        price: 720
---

::section-pricing
::
```

## `content/faq.md`

Each `## Question` heading starts one entry; everything until the next `##` is the answer. Lines
starting with `#` or `<!--` are ignored, and empty answers are dropped.

## `content/sections/*.md`

Plain markdown for each built-in page and the hero. The first `# Heading` becomes the section title
and the first paragraph becomes the summary. Bullets containing pipes become cards:
`- Title | meta | body | link | image`.

## `content/answers/*.md`

Answer cards: frontmatter with `id`, `question_aliases` and `follow_up_chips`, then the body, then
optional `## Media` and `## Actions`.

```md
---
id: example
question_aliases:
  - "what are your hours"
follow_up_chips:
  - "Contact us"
---

Answer body.

## Actions

- [Book now](/contact) | primary
```

The `| primary` variant is a template extension; the platform emits plain links.

## Chips and mentions are commands

When a visitor clicks a chip or picks an `@`-mention, the site sends the label as the API
`command`. That keeps the answer deterministic and free. Make each chip match a content alias or
question exactly.

## SEO and agent discovery

Each section is prerendered with real headings and metadata. The build also generates
`sitemap.xml`, `llms.txt` and `.well-known/agent.json`, so search engines and agents can read the
same content the chat uses.
