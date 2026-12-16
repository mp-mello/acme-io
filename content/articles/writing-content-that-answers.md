---
title: Writing content that answers
description: How to shape your copy so most visitor questions resolve instantly, without a model call.
date: "2026-12-08"
author: Mello
tags:
  - Content
  - Chat
cover_image: /images/chat.svg
---

Most sites answer the same handful of questions over and over. Write those down once, in the
right shape, and the chat can answer them instantly for free.

## Start with the questions, not the pages

List what people ask before they buy, book or call. Hours, pricing, insurance, parking, delivery,
availability. Those belong in chat. Save pages for things people scan: services with details, a
menu, a portfolio, a booking form.

## Three content types, three jobs

- **FAQ records** in `content/faq.md` answer repeated short questions. One question, one answer.
- **Section records** in `content/sections/*.md` are page copy and the hero. The first paragraph is the summary.
- **Answer cards** in `content/answers/*.md` are for chips and repeated topics, with aliases, follow-up chips, media and actions.

## Make chips deterministic

A chip sends its own text as the API command. If the chip says "Office hours" but the matching
alias says "When are you open?", the fast path misses. Keep the chip text identical to an alias or
question.

## Write answers a person would say

Short first sentence, then the detail. Avoid "It depends" without saying what it depends on. If the
answer changes by location or plan, say so and link to the page that has the table.

## A quick checklist

1. Every chip has a matching alias.
2. Every page has a summary paragraph.
3. No FAQ answer starts with a heading.
4. Prices and hours exist in one place only.
5. Run `pnpm check:content` before publishing.

More detail lives in the [Content & answers](/content) guide and [How it works](/how-it-works).
