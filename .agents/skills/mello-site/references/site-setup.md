# Site setup process

The standard flow for the builder agent when a user spins up a new site. Optimize for a working vanilla site in minutes, then a short interview that decides what lives in chat vs. on a page.

## Stage 1: quick start (5 questions, then build)

Ask only these, in one batch, and offer a sensible default for each:

1. **Site name** (default: the business name).
2. **One-line description** (what do you do, for whom).
3. **Primary color** (default: the preset blue; accept a hex, a brand color or "keep default").
4. **Logo** (optional; if none, the name renders as a wordmark).
5. **Contact** (email and/or phone; the city helps with local SEO).

Then immediately scaffold a vanilla site:

```
/         hero → faq → contact
/about    about (only if they gave a story; otherwise skip)
/contact  contact
/privacy  privacy   (starter policy)
/terms    terms     (starter terms)
```

Chips: four that map to real FAQ/answer-card aliases, e.g. "What services do you offer?", "What are your hours?", "Where are you located?", "How do I get in touch?".

This gives the user something to look at before the richer interview. Say what you built and what you skipped.

## Stage 2: content triage interview

Goal: decide what is answered in chat and what gets a page. **Default to chat.** A chat answer is the cheapest to maintain (L0 content/answer card), the most flexible, and works on every page.

For each fact the user mentions, classify it:

| Content | Where it goes | Why |
| --- | --- | --- |
| Hours, policies, insurance, parking, directions, price ranges, "do you do X", staff bios, dietary options, return policy | **Chat** (FAQ + answer card) | People ask these in many different words; the answer engine handles paraphrases. |
| A short summary of the business, 3–6 services with details, menu, portfolio, pricing table, booking form, gallery | **Static page** | Needs scanning, visuals, links or a form. |
| A service or topic with both a summary and depth | **Both**: short page section + chat answer card linking to it | The page is the destination; chat is the fast answer. |
| Legal, privacy, terms | **Static page** | Linked from the footer and expected to be readable. |

Rules:

- If in doubt, put it in chat and add a follow-up chip to the relevant page.
- A page needs at least three sections or a real form to justify itself; otherwise fold it into an existing page.
- Never invent a page just because a preset has one. Empty pages hurt SEO and confuse the menu.
- Keep the page count small: one content page per business area, plus contact and legal.

## Interview script (short)

Ask in small batches, never more than five questions:

1. "Who are your customers and what do they usually ask before buying or booking?"
2. "What are the top 5 questions you answer on the phone?"
3. "Do you have services/menu/projects with prices, photos or documents?"
4. "Do you want people to book, call, buy or just message you?"
5. "Anything that must be a page, like a menu, portfolio or policy?"

For each answer, restate the plan: "I'll put hours and insurance in chat (instant answers), and a Services page with the four treatments you listed."

## Output checklist

- `site.config.ts`: name, description, chips, page set, persona.
- `content/pages/**`: one file per custom page, with frontmatter and MDC where needed.
- `content/sections/*.md`: one file per chosen built-in section.
- `content/faq.md` and `content/answers/*.md`: chat-first facts and rich answers.
- `site.zones.ts` / `site.style.ts`: durable branding and menu choices, since the seeder can overwrite `site.config.ts`.
- `public/logo.svg`: if a logo was provided.
- Run `pnpm check:content`, then `npx nuxt generate`, then preview.

## Vanilla default

When the user has no preferences, ship:

- Hero with the name and one-line description.
- Chat with four useful chips.
- FAQ with 5–8 records.
- Contact section.
- Privacy and Terms starters.
- No extra pages. Add them only when the triage interview asks for them.
