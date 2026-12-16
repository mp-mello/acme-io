---
id: instant-answers
question_aliases:
  - "How do answers stay instant?"
  - "how do answers stay instant"
follow_up_chips:
  - "How does it work?"
  - "What can I customize?"
---

Most answers never touch a model. The L0 path resolves a chip, mention or page command directly, then for typed text it classifies locally, matches your published content exactly, tries a semantic match, and checks a cache.

You control how often that succeeds:

- Keep your FAQ and answer cards complete and consistent.
- Give each suggestion chip an alias with the exact same text.
- Cover common paraphrases as extra aliases or FAQ questions.
- Use `@`-mentions for sections you want reachable deterministically.

When L0 misses, L1 is free and L2 is capped. A complete content set is the cheapest way to keep answers fast.
