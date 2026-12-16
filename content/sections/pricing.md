# Plans & AI cost

Not every answer costs the same. Mello is built so most conversations cost nothing.

## What is free

- **L0 instant answers**: chips, page links, `@`-mentions, exact content matches, semantic matches and cached answers use zero model tokens.
- **L1 intent routing**: a free model classifies the question; you are not billed for it.
- **Fallback cards**: when a cap or gate blocks a paid answer, the visitor still gets a helpful card.

## What is metered

- **L2 knowledge answers**: a low-tier RAG pass over your site knowledge, only when your plan, wallet balance, daily AI cap and visitor quota all allow it.
- **Forms and bookings**: submissions are not AI usage; they use the platform's normal event and notification pipeline.
- **Hosting**: Bunny CDN, domains and SSL are part of your Mello plan, separate from AI usage.

## Caps protect you

Each site has a daily AI cap (default $1, adjustable), per-visitor turn limits and a per-visitor L2 quota. When a cap is reached, the chat returns deterministic answers only; it never silently spends more.

## Current plans

Plans and prices change. Use the Mello dashboard for the current plan list, wallet balance and usage. This page is deliberately not a price list: the numbers in your dashboard are the source of truth.

If you want your site to avoid paid answers entirely, keep L2 out of the picture by keeping complete FAQ and answer-card content in Mello.
