import {
  heroPreset,
  heroPresetDefaults,
  normalizeHeroPresetProps,
  type HeroPresetSurfaceProps,
} from "~~/shared/hero-presets";

/**
 * Shared plumbing for a stock hero preset: site copy, the preset's knobs with
 * catalog defaults applied, and the copy-visibility switch.
 *
 * Usage inside a preset component:
 *
 *   const props = defineProps<HeroPresetSurfaceProps>();
 *   const { title, summary, eyebrow, prop, flag, copy_class, image } =
 *     useHeroPreset("split", props);
 */
export function useHeroPreset(preset_id: string, surface: HeroPresetSurfaceProps = {}) {
  const { config } = useSiteConfig();
  const { content } = useSiteContent();

  const preset = heroPreset(preset_id);

  const values = computed<Record<string, string | boolean>>(() => ({
    ...heroPresetDefaults(preset_id),
    ...normalizeHeroPresetProps(preset_id, surface.hero_props),
  }));

  const title = computed(() => content.sections.hero?.title ?? config.name);
  const summary = computed(() => content.sections.hero?.summary || config.description);
  const eyebrow = computed(() =>
    config.name.trim().toLowerCase() === title.value.trim().toLowerCase() ? "" : config.name
  );

  const media_url = computed(() => surface.media_url ?? "");
  const copy_class = computed(() => (surface.show_content === false ? "visually-hidden" : ""));

  /** A string knob, with the catalog default already applied. */
  function prop(key: string): string {
    const value = values.value[key];
    return typeof value === "string" ? value : "";
  }

  /** A boolean knob, with the catalog default already applied. */
  function flag(key: string): boolean {
    return values.value[key] === true;
  }

  /** An image knob that falls back to the hero media. */
  function image(key = "image"): string {
    return prop(key) || media_url.value;
  }

  /** Multi-line URL knob (one per line), with the hero media as fallback. */
  function images(key = "images"): string[] {
    const list = prop(key)
      .split(/\s*\n\s*/)
      .map((entry) => entry.trim())
      .filter(Boolean);
    return list.length ? list : media_url.value ? [media_url.value] : [];
  }

  return {
    preset,
    values,
    title,
    summary,
    eyebrow,
    media_url,
    copy_class,
    prop,
    flag,
    image,
    images,
  };
}
