import site_media from "#site-media";
import { readHeroPreview } from "~~/shared/hero-presets";
import { deepMerge } from "~~/shared/site-settings";
import type { DeepPartial, SiteZones } from "~~/shared/site";

export function useSiteZones() {
  const { config, zones: merged_zones } = useSiteConfig();
  const route = useRoute();

  const preview = ref<DeepPartial<SiteZones> | null>(null);

  // The platform gallery previews a preset with ?hero_layout=<id>&hero_props=<json>.
  // It applies after mount so the prerendered hero stays canonical and hydration matches.
  if (import.meta.client) {
    onMounted(() => {
      const preview_hero = readHeroPreview(route.query.hero_layout, route.query.hero_props);
      if (preview_hero) preview.value = { hero: preview_hero };
    });
  }

  function resolve(preview_zones?: DeepPartial<SiteZones> | null): SiteZones {
    const merged = preview_zones ? deepMerge(merged_zones, preview_zones) : merged_zones;
    return {
      ...merged,
      hero: {
        ...merged.hero,
        // Explicit media_url wins, then a hero.* file in public/images, then the seeded theme.
        media_url: merged.hero.media_url || site_media.hero_url || config.theme.background_url || "",
      },
    };
  }

  const zones = reactive(resolve(preview.value)) as SiteZones;

  watch(preview, (value) => {
    Object.assign(zones, resolve(value));
  });

  return { zones, hero: toRef(zones, "hero") };
}
