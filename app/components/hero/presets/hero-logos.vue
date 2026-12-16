<script setup lang="ts">
import type { HeroPresetSurfaceProps } from "~~/shared/hero-presets";

const props = defineProps<HeroPresetSurfaceProps>();
const { title, summary, eyebrow, copy_class, prop, flag } = useHeroPreset("logos", props);

const logos = computed(() =>
  prop("logos")
    .split(/\s*\n\s*/)
    .map((entry) => entry.trim())
    .filter(Boolean)
    .slice(0, 8)
);
</script>

<template>
  <div class="hero-preset hero-preset--logos">
    <div class="hero-preset__copy" :class="copy_class">
      <p v-if="eyebrow" class="hero-preset__eyebrow">{{ eyebrow }}</p>
      <h1 id="hero-title" class="hero-preset__title">{{ title }}</h1>
      <p v-if="flag('show_summary')" class="hero-preset__summary">{{ summary }}</p>
    </div>
    <div v-if="logos.length" class="hero-preset__logos">
      <p v-if="prop('caption')" class="hero-preset__logos-caption">{{ prop("caption") }}</p>
      <div class="hero-preset__logos-row">
        <HeroVisual
          v-for="(logo, index) in logos"
          :key="`${logo}-${index}`"
          class="hero-preset__logo"
          :src="logo"
          :width="200"
          :height="60"
        />
      </div>
    </div>
  </div>
</template>
