<script setup lang="ts">
import type { HeroPresetSurfaceProps } from "~~/shared/hero-presets";

const props = defineProps<HeroPresetSurfaceProps>();
const { title, summary, eyebrow, copy_class, media_url, prop, flag } = useHeroPreset(
  "media",
  props
);
</script>

<template>
  <div
    class="hero-preset hero-preset--media"
    :data-align="prop('align')"
    :data-overlay="prop('overlay')"
  >
    <HeroVisual
      class="hero-preset__background"
      :src="media_url"
      eager
      :width="1920"
      :height="1080"
    />
    <div class="hero-preset__copy" :class="copy_class">
      <p v-if="eyebrow" class="hero-preset__eyebrow">{{ eyebrow }}</p>
      <h1 id="hero-title" class="hero-preset__title">{{ title }}</h1>
      <p v-if="flag('show_summary')" class="hero-preset__summary">{{ summary }}</p>
    </div>
  </div>
</template>
