# How it works

Your Mello site is a chat-first website: visitors ask questions, and the answer engine
responds from your own content before it ever reaches for a language model.

## Three answer levels

Every question walks the same cascade, cheapest first.

- L0 · instant | Zero tokens | A chip, page link or `@`-mention resolves directly. Typed text is classified locally, then matched against your published content exactly, then semantically. Answers are cached.
- L1 · free intent | Zero cost | A free model reads the question and returns a small intent JSON, which renders a deterministic card or action.
- L2 · paid knowledge | Capped | Only when the plan, wallet, daily cap and visitor quota all allow it: a low-tier RAG pass over the top knowledge chunks.

If a gate fails, the visitor gets a deterministic fallback card with your contact form. The site
never calls a paid model just because something failed.

## What that means for you

- The more complete your content and answer cards, the more questions resolve at L0 for free.
- Chips and mentions always take the deterministic path, so label them with the exact question
  they should answer.
- L2 answers cost money; L0 and L1 do not. Your daily cap and visitor quotas keep spend bounded.

## Pages and chat share one content model

Every section in `content_sections` becomes a normal prerendered page for search engines and
direct links. The chat answers from the same markdown, so you edit copy once.

## What visitors see

- A hero with your branding and an optional interactive component.
- A menu pill that opens pages, prompts and recent conversations.
- A chat input above all content, and a message panel that opens above it.

Transcripts are stored by the platform, not in the visitor's browser. Only the recent-conversation
list is kept locally so visitors can reopen a thread.
