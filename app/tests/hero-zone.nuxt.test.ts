import { mountSuspended } from "@nuxt/test-utils/runtime";
import { expect, test } from "vitest";
import HeroCentered from "~/components/hero/presets/hero-centered.vue";
import HeroSplit from "~/components/hero/presets/hero-split.vue";
import HeroZone from "~/components/zones/hero-zone.vue";
import {
  HERO_PRESET_CATEGORIES,
  HERO_PRESETS,
  heroPresetDefaults,
  normalizeHeroPresetProps,
  readHeroPreview,
} from "~~/shared/hero-presets";
import { isAbsoluteUrl } from "~~/shared/site";

test("absolute media URLs are distinguished from repo-relative ones", () => {
  expect(isAbsoluteUrl("https://cdn.example.com/hero.jpg")).toBe(true);
  expect(isAbsoluteUrl("http://cdn.example.com/hero.jpg")).toBe(true);
  expect(isAbsoluteUrl("/images/hero.webp")).toBe(false);
  expect(isAbsoluteUrl("//cdn.example.com/hero.jpg")).toBe(false);
});

test("the hero fills the viewport and renders the seeded hero copy", async () => {
  const wrapper = await mountSuspended(HeroZone);

  const hero = wrapper.find(".hero-zone");
  expect(["solid", "gradient", "image", "video", "scroll-frames", "interactive"]).toContain(
    hero.attributes("data-hero-mode")
  );
  // No preset is selected by default, so the stock media hero renders.
  expect(hero.attributes("data-hero-layout")).toBeUndefined();
  expect(wrapper.find("h1").text()).toBeTruthy();
  expect(wrapper.find(".hero-zone__summary").text()).toBeTruthy();
  // The eyebrow is omitted when it would repeat the h1 exactly.
  const eyebrow = wrapper.find(".hero-zone__eyebrow");
  if (eyebrow.exists()) {
    expect(eyebrow.text()).not.toBe(wrapper.find("h1").text());
  }
  // Suggestions moved into the chat zone, so the hero stays clear.
  expect(wrapper.find(".prompt-pill").exists()).toBe(false);
});

test("the fallback hero renders on the primary surface", async () => {
  const wrapper = await mountSuspended(HeroZone);

  const hero = wrapper.find(".hero-zone");
  expect(hero.attributes("data-hero-mode")).toBe("solid");
  expect(hero.attributes("style")).toContain("background-color");
  expect(wrapper.find(".hero-zone__media img").exists()).toBe(false);
});

test("the hero gallery manifest is internally consistent", () => {
  expect(HERO_PRESETS.length).toBeGreaterThan(0);

  const ids = new Set<string>();
  for (const preset of HERO_PRESETS) {
    expect(ids.has(preset.id)).toBe(false);
    ids.add(preset.id);
    expect(preset.component).toMatch(/^[A-Z][A-Za-z0-9]+$/);
    expect(HERO_PRESET_CATEGORIES.some((category) => category.id === preset.category)).toBe(true);

    const keys = new Set<string>();
    for (const prop of preset.props) {
      expect(keys.has(prop.key)).toBe(false);
      keys.add(prop.key);
      if (prop.type === "select") {
        expect(prop.options?.length).toBeTruthy();
        expect(prop.options?.some((option) => option.value === prop.default)).toBe(true);
      }
    }
  }
});

test("every catalog preset has a component in the registry", () => {
  const names = heroPresetComponentNames();
  for (const preset of HERO_PRESETS) {
    expect(names).toContain(preset.component);
    expect(resolveHeroPresetComponent(preset.component)).toBeTruthy();
  }
  expect(resolveHeroPresetComponent("HeroDoesNotExist")).toBeNull();
});

test("preset knobs drop unknown keys and wrong types", () => {
  expect(heroPresetDefaults("split")).toMatchObject({ align: "left", show_summary: true });
  expect(
    normalizeHeroPresetProps("split", {
      align: "right",
      image: 42,
      nope: "x",
      show_summary: false,
    })
  ).toEqual({ align: "right", show_summary: false });
  expect(normalizeHeroPresetProps("split", { align: "top" })).toEqual({});
  expect(normalizeHeroPresetProps("does-not-exist", { align: "right" })).toEqual({});
});

test("the preview query parses a known layout and ignores malformed input", () => {
  expect(readHeroPreview("split", '{"align":"right"}')).toEqual({
    layout: "split",
    props: { align: "right" },
  });
  expect(readHeroPreview("does-not-exist", "")).toBeNull();
  expect(readHeroPreview("split", "{not json")).toEqual({ layout: "split", props: {} });
  expect(readHeroPreview(["split"], ['{"image":"/media/a.jpg"}'])).toEqual({
    layout: "split",
    props: { image: "/media/a.jpg" },
  });
});

test("a stock preset renders its own copy and knobs", async () => {
  const wrapper = await mountSuspended(HeroCentered, {
    props: { hero_props: { cta_label: "Get started", cta_href: "/pricing" } },
  });

  expect(wrapper.find("#hero-title").text()).toBeTruthy();
  const cta = wrapper.find(".hero-preset__cta");
  expect(cta.text()).toBe("Get started");
  expect(cta.attributes("href")).toBe("/pricing");
});

test("hiding preset content keeps the h1 for SEO", async () => {
  const wrapper = await mountSuspended(HeroCentered, { props: { show_content: false } });

  expect(wrapper.find("#hero-title").exists()).toBe(true);
  expect(wrapper.find(".hero-preset__copy").classes()).toContain("visually-hidden");
});

test("the split preset keeps an image slot and a single h1", async () => {
  const wrapper = await mountSuspended(HeroSplit, {
    props: { hero_props: { align: "right" } },
  });

  expect(wrapper.findAll("h1")).toHaveLength(1);
  expect(wrapper.find(".hero-preset--split").attributes("data-align")).toBe("right");
  expect(wrapper.find(".hero-preset__visual").exists()).toBe(true);
});
