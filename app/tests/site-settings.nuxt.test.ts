import { expect, test } from "vitest";
import { validateSiteSettings } from "~~/build/validate-settings";
import { deepMerge, resolveSiteSettings } from "~~/shared/site-settings";
import type { SiteConfig, SiteStyle, SiteZones } from "~~/shared/site";

const config = {
  name: "Config name",
  description: "From config",
  theme: {
    primary_color: "#111111",
    secondary_color: "#222222",
    background_url: "",
    logo_url: "/logo.svg",
  },
  content_sections: ["hero"],
  agent_persona: "",
  suggested_chips: ["Config chip"],
} satisfies SiteConfig;

const style = {
  variant: "solid",
  density: "comfortable",
  color_mode: "system",
  accent_color: "",
  accent_secondary_color: "",
  tokens: { "--chat-radius": "10px" },
} satisfies SiteStyle;

const zones = {
  hero: {
    mode: "image",
    media_url: "/images/hero.webp",
    component: "",
    layout: "",
    props: {},
    show_content: true,
  },
  menu: {
    nav: [],
    cta: { label: "Start a chat", to: "/" },
    pinned: [],
    prompts: [],
    actions: ["start-chat"],
    pages: "all",
  },
  chat: {
    position: "bottom-center",
    features: { human_handoff: false, support: false, voice: false, attachments: false },
  },
} satisfies SiteZones;

test("settings leaves win over style, zones and config while siblings fall through", () => {
  const resolved = resolveSiteSettings({
    config,
    style,
    zones,
    settings: {
      schema_version: 1,
      identity: {
        name: "Settings name",
        logo_url: "https://cdn.example.com/logo.svg",
        suggested_chips: ["Settings chip"],
      },
      style: {
        variant: "glass",
        background_color: "#101820",
        font_family: "DM Sans",
        tokens: { "--chat-radius": "20px" },
      },
      zones: {
        hero: {
          mode: "video",
          media_url: "https://cdn.example.com/hero.mp4",
          layout: "split",
          props: { align: "right" },
        },
        menu: { cta: { label: "Book" } },
      },
    },
  });

  expect(resolved.config.name).toBe("Settings name");
  expect(resolved.config.description).toBe("From config");
  expect(resolved.config.theme.logo_url).toBe("https://cdn.example.com/logo.svg");
  expect(resolved.config.suggested_chips).toEqual(["Settings chip"]);
  expect(resolved.style.variant).toBe("glass");
  expect(resolved.style.density).toBe("comfortable");
  expect(resolved.style.background_color).toBe("#101820");
  expect(resolved.style.font_family).toBe("DM Sans");
  expect(resolved.style.tokens).toEqual({ "--chat-radius": "20px" });
  expect(resolved.zones.hero.mode).toBe("video");
  expect(resolved.zones.hero.layout).toBe("split");
  expect(resolved.zones.hero.props).toEqual({ align: "right" });
  expect(resolved.zones.hero.show_content).toBe(true);
  expect(resolved.zones.menu.cta).toEqual({ label: "Book", to: "/" });
  expect(resolved.zones.menu.actions).toEqual(["start-chat"]);
});

test("no settings file means pure defaults", () => {
  const resolved = resolveSiteSettings({ config, style, zones });

  expect(resolved.config).toEqual(config);
  expect(resolved.style).toEqual(style);
  expect(resolved.zones).toEqual(zones);
  expect(resolved.settings).toEqual({ schema_version: 1 });
});

test("arrays replace instead of merging", () => {
  expect(deepMerge({ chips: ["a", "b"], keep: true }, { chips: ["c"] })).toEqual({
    chips: ["c"],
    keep: true,
  });
});

test("invalid settings report schema violations", () => {
  const { errors } = validateSiteSettings({
    schema_version: 2,
    identity: { logo_url: "/logo.svg", suggested_chips: [""] },
    style: { variant: "framer", density: "tight", background_color: 5, font_family: 42 },
    zones: {
      hero: {
        mode: "carousel",
        layout: "carousel",
        props: { align: "center", nope: true },
      },
      menu: { actions: ["deploy"] },
      chat: { features: { voice: "yes" } },
    },
  });

  const joined = errors.join("\n");
  expect(joined).toContain("schema_version must be 1");
  expect(joined).toContain("absolute http(s) URL");
  expect(joined).toContain("style.variant");
  expect(joined).toContain("style.density");
  expect(joined).toContain("style.background_color");
  expect(joined).toContain("style.font_family");
  expect(joined).toContain("zones.hero.mode");
  expect(joined).toContain("zones.hero.layout");
  expect(joined).toContain("zones.hero.props.align");
  expect(joined).toContain("zones.hero.props.nope");
  expect(joined).toContain("zones.menu.actions");
  expect(joined).toContain("zones.chat.features.voice");
});
