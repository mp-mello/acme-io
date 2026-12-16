---
id: customize
question_aliases:
  - "What can I customize?"
  - "what can i customize"
follow_up_chips:
  - "How does it work?"
  - "How do I publish?"
---

Almost everything: branding, colors, light or dark mode, the hero, the menu, chat style and page copy.

- **`site.config.ts`** holds name, description, logo, colors, background, persona and chips. The seeder can overwrite it.
- **`site.style.ts`** holds the chat style, density, color mode and accent overrides. It survives updates.
- **`site.zones.ts`** holds hero mode and media, the interactive hero component, menu zones and chat feature flags.
- **`content/`** holds your copy: pages, FAQ and answers.
- **`app/components/custom/`** is for your own components, including an interactive hero.

## Actions

- [Open the customization guide](/customize) | primary
