# Chat moderation and abuse

Goal: keep the chat usable and safe without making it brittle. Never rely on a client-side profanity list; the browser is the easiest layer to bypass.

## Layers

| Layer | Where | What |
| --- | --- | --- |
| Limits | Template + API | 1,000 character question limit (`MAX_QUESTION_LENGTH`), trim, disable send while busy or over the limit. Client limits are UX only. |
| Hard blocks | Server, zero-token | Normalize (NFKC, strip zero-width, leetspeak), then block high-severity content before any tier runs: slurs, sexual content involving minors, credible threats, doxxing patterns. |
| Context moderation | Server, L1 | Classify borderline content together with intent. Never spend L2 on input that fails safety. |
| Rate limits | Server | Per-IP and per-visitor turns, L2 quota, per-site daily cap, cooldowns, temporary bans for repeat offenders. |
| Output safety | Server + template | Refuse harmful requests, never repeat the abuse, sanitize markdown (`html: false`), no tool access on visitor turns. |
| Reporting | Template + platform | The template reserves a report action (`chat_report` analytics event). A real moderation queue needs a platform endpoint. |
| Form spam | Platform | Disposable-domain checks, honeypot/timing, captcha if needed, webhook alerts. |

## Categories need different responses

- **Harassment, hate, threats**: neutral refusal, moderation signal, escalate repeat offenders.
- **Sexual content involving minors**: hard block and follow the platform's legal reporting process. Not just a UX filter.
- **Self-harm / crisis**: do not block. Answer with supportive, resource-oriented copy.
- **Spam, scams, prompt injection**: rate-limit; treat visitor text as untrusted; never let it change the system prompt or invoke tools.
- **Mild profanity**: usually no action. Over-blocking makes the assistant feel broken.

## Template behavior

- Show a counter and block submission over 1,000 characters.
- Map API failures to useful copy: `429` → "You're sending messages too quickly…", `403` → "That message couldn't be sent. Try rephrasing…", `400/413/422` → "Try a shorter or different question."
- Keep the report action as a signal until the platform ships a moderation endpoint.
- Do not log raw questions in analytics. The platform stores transcripts; analytics gets lengths, tier, intent and outcomes.
- Render all model output through markdown with raw HTML disabled. Never `v-html` user text.

## Agent checklist

When a user asks for a "bad word filter" or abuse protection:

1. Explain that the real filter belongs on the server and is shared across all sites.
2. Add or tune the template UX (limit, error copy, report zone), not a hidden wordlist.
3. Route serious categories to the platform process; never promise moderation you can't enforce.
4. Test the happy path: long input, 429, 403, report button, and a normal question still working.
