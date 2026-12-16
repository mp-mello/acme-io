// Presentation zones. The platform seeder never writes this file.
// Hero media: leave media_url empty to auto-pick the first hero.* file in public/images.
export const site_zones = {
  hero: {
    mode: "solid" as "solid" | "gradient" | "image" | "video" | "scroll-frames" | "interactive",
    media_url: "",
    // Interactive mode renders this component from app/components/custom/*.vue, by PascalCase
    // file name (e.g. "VillaTourHero"). Empty means no interactive hero.
    component: "",
    // Stock hero preset from the gallery (shared/hero-presets.ts). Interactive mode wins when
    // both are set; empty keeps the media hero above.
    layout: "",
    // Knobs for the chosen preset, e.g. { align: "right", show_summary: false }.
    props: {} as Record<string, unknown>,
    // Show the hero title/summary from content/sections/hero.md. Set false once a custom hero
    // provides its own copy (the h1 stays in the DOM for SEO).
    show_content: true,
  },
  menu: {
    nav: [] as string[],
    cta: { label: "Start a chat", to: "/" } as { label: string; to: string } | null,

    // Command menu (top drawer) zones: New chat is always top-level, Recent comes from browser
    // storage, Pinned is configurable, and Browse drills into Suggestions, Articles, Answers,
    // Pages and Preferences.
    pinned: [] as string[],
    prompts: [] as string[], // empty = site.config.ts suggested_chips
    // Deprecated compatibility field; New chat is always top-level.
    actions: [] as ("start-chat" | "new-chat")[],
    pages: [
      "/how-it-works",
      "/customize",
      "/content",
      "/publishing",
      "/pricing",
      "/contact",
    ] as "all" | string[],
  },
  chat: {
    position: "bottom-center" as "bottom-center",
    // Reserved zones for platform features. All off until the capability ships:
    // human handoff (roadmap R0–R3), support, voice (deferred), attachments.
    features: {
      human_handoff: false,
      support: false,
      voice: false,
      attachments: false,
    },
  },
};

export default site_zones;
