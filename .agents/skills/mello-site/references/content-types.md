# Content types and menu taxonomy

One shared vocabulary for the template, the platform panel and the Browse menu. Every content
kind that can render on a site is listed here; if a kind is added, add it to this file and to the
menu (or record why it has no menu entry).

## Kinds

| Kind | Repo path | Route / use | Menu group | Counted by |
| --- | --- | --- | --- | --- |
| FAQ | `content/faq.md` | FAQ page | Answers | one per `## Question` heading |
| Answer card | `content/answers/**/*.md` | chat answer cards | Answers | one per file (aliases are its searchable text) |
| Section | `content/sections/*.md` | page and hero blocks | none (builder metadata only) | active ids in `content_sections` |
| Article | `content/articles/*.md` | `/articles`, `/articles/:slug` | Articles | one per file |
| Free page | `content/pages/**/*.md` | `/<path>` | Pages | one per file with `nav` and not `hidden` |
| Form | `content/forms/**/*.yml` | chat form definitions | none yet | one per file (not parsed by the template yet) |
| Comparison | platform-only for now | chat answers | Answers (when it exists) | platform record count |

Sections are blocks; pages are routes. A section can back a page, but sections are builder metadata
and are not shown as a visitor menu group.

## Menu groups and count formulas

| Menu group | Source | Formula | Template today |
| --- | --- | --- | --- |
| Chat | always rendered top-level **New chat** | 1 | 1 |
| Suggestions | Suggestion chips: `site.settings.json` `identity.suggested_chips` → `site.config.ts` `suggested_chips`; `site.zones.ts` `menu.prompts` overrides both | `len(effective chips)` | 5 |
| Articles | `content/articles/*.md` | file count | 3 |
| Answers | FAQ + answer cards (+ comparisons) | `len(unique(normalized text) − texts already in Suggestions)` | 20 |
| Pages | Curated stock routes (`menu.pages` or `PAGE_ROUTES`, minus `/` and `/articles`) + free pages | `len(stock routes) + len(free pages with nav && !hidden)` | 6 + 2 = 8 |
| Preferences | install (when offered) + theme | `len(dynamic)` | 1 (+ install) |
| Recent | visitor `localStorage` | not content | dynamic |

Notes:

- `Answers` dedupes against `Suggestions` so the same text is not listed twice in the menu. Without
  that subtraction the Q&A union is 25; with it, 20. The platform's "≈28" is a different formula
  over its own record set (raw FAQ plus aliases). If one number is needed everywhere, use the
  formula above, or show record counts and menu counts side by side.
- `Pages` is a flat visitor route list. Stock routes and free pages are not separated into
  provenance groups; nested free paths are indented under their parent. `/` is omitted because
  New chat is top-level, and `/articles` is omitted because the Articles category covers it.
- Sections are not a visitor menu group. Extra section files are drafts until added to
  `content_sections`.
- Hidden free pages are routable but omitted from `Pages`; `nav: false` pages are omitted too.
- Arrays in `site.settings.json` (for example `menu.pages`) replace the default array, they do not
  concatenate. `menu.actions` is accepted for compatibility but ignored.

## Platform panel mapping

The panel currently treats `content/pages/**`, `content/faq.md`, `content/answers/**` and
`content/forms/**` as "pages" and `content/sections|articles|comparisons/**` as legacy pages. The
kind names above are the shared vocabulary; "page" should mean a routable document, not every
content record.

## Rules

- One fact, one canonical home. Link instead of duplicating.
- Anything that renders must be reachable from this table.
- Deduplicate menu entries by normalized text, not by file.
- Chips are a shortcut to content, not a content kind of their own.
- Media lives on Bunny; `public/` holds template defaults only.
