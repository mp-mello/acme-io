<script setup lang="ts">
import { heroPreset } from "~~/shared/hero-presets";
import { isAbsoluteUrl } from "~~/shared/site";

const { config, theme_tokens } = useSiteConfig();
const { content } = useSiteContent();
const { hero } = useSiteZones();

const title = computed(() => content.sections.hero?.title ?? config.name);
const summary = computed(() => content.sections.hero?.summary || config.description);
const show_eyebrow = computed(() => config.name.trim().toLowerCase() !== title.value.trim().toLowerCase());

const reduced_motion = ref(false);
const media_failed = ref(false);

// A stock gallery preset owns the hero surface: it renders its own copy (and its own h1).
// An unknown layout or a missing component falls back to the stock media hero below.
const preset = computed(() => (hero.value.layout ? heroPreset(hero.value.layout) : undefined));
const preset_component = computed(() =>
  preset.value ? resolveHeroPresetComponent(preset.value.component) : null
);
const active_preset = computed(() => (preset.value && preset_component.value ? preset.value : undefined));

const is_video = computed(
  () =>
    (hero.value.mode === "video" || hero.value.mode === "scroll-frames") &&
    /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(hero.value.media_url)
);

const has_media = computed(
  () =>
    ["image", "video", "scroll-frames", "interactive"].includes(hero.value.mode) &&
    Boolean(hero.value.media_url)
);

const is_remote_image = computed(
  () => has_media.value && !is_video.value && isAbsoluteUrl(hero.value.media_url)
);

// Any component in app/components/custom/*.vue can be the interactive hero, by PascalCase
// file name. There is deliberately no stock implementation: it is user-built.
const interactive_component = computed(() =>
  hero.value.component ? resolveHeroComponent(hero.value.component) : null
);

// The image NuxtImg renders at 1920x1080 through the Bunny provider (see the template).
const preload_href = computed(() => {
  if (active_preset.value) return "";
  if (!has_media.value || is_video.value || !hero.value.media_url.startsWith("/")) return "";
  const separator = hero.value.media_url.includes("?") ? "&" : "?";
  return `${hero.value.media_url}${separator}width=1920&height=1080`;
});

useHead({
  link: computed(() =>
    preload_href.value
      ? [{ rel: "preload", as: "image", href: preload_href.value, fetchpriority: "high" }]
      : []
  ),
});

const background_style = computed(() => {
  // Presets bring their own surface.
  if (active_preset.value) return {};
  // The fallback hero sits on the brand primary color. Gradient mode layers its
  // gradient on top; media modes keep the primary surface behind/while loading.
  if (hero.value.mode === "gradient" && !has_media.value) {
    return {
      backgroundColor: theme_tokens.primary_color,
      backgroundImage: `linear-gradient(135deg, ${theme_tokens.primary_color}, ${theme_tokens.secondary_color})`,
    };
  }
  return { backgroundColor: theme_tokens.primary_color };
});

onMounted(() => {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  reduced_motion.value = query.matches;
  query.addEventListener("change", (event) => {
    reduced_motion.value = event.matches;
  });
});
</script>

<template>
  <section
    class="hero-zone"
    :class="{ 'hero-zone--preset': active_preset }"
    :data-hero-mode="hero.mode"
    :data-hero-layout="active_preset?.id"
    :style="background_style"
    aria-labelledby="hero-title"
  >
    <div v-if="hero.mode === 'interactive'" class="hero-zone__media hero-zone__media--interactive">
      <component
        :is="interactive_component"
        v-if="interactive_component"
        :media_url="hero.media_url"
        :hero_props="hero.props"
      />
    </div>
    <div v-else-if="preset_component" class="hero-zone__media hero-zone__media--preset">
      <component
        :is="preset_component"
        :media_url="hero.media_url"
        :hero_props="hero.props"
        :show_content="hero.show_content"
      />
    </div>
    <div v-else class="hero-zone__media" aria-hidden="true">
      <video
        v-if="has_media && is_video && !reduced_motion"
        :src="hero.media_url"
        autoplay
        muted
        loop
        playsinline
        preload="metadata"
        @error="media_failed = true"
      />
      <img
        v-else-if="is_remote_image"
        :src="hero.media_url"
        width="1920"
        height="1080"
        loading="eager"
        fetchpriority="high"
        decoding="async"
        alt=""
        @error="media_failed = true"
      />
      <NuxtImg
        v-else-if="has_media"
        :src="hero.media_url"
        width="1920"
        height="1080"
        densities="1x"
        loading="eager"
        fetchpriority="high"
        decoding="async"
        alt=""
        @error="media_failed = true"
      />
    </div>

    <div
      v-if="!active_preset"
      class="hero-zone__content"
      :class="{ 'visually-hidden': !hero.show_content }"
    >
      <p v-if="show_eyebrow" class="hero-zone__eyebrow">{{ config.name }}</p>
      <h1 id="hero-title" class="hero-zone__title">{{ title }}</h1>
      <p class="hero-zone__summary">{{ summary }}</p>
    </div>
  </section>
</template>
