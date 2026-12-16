<script setup lang="ts">
import type { HeroPresetSurfaceProps } from "~~/shared/hero-presets";

const props = defineProps<HeroPresetSurfaceProps>();
const { title, summary, eyebrow, copy_class, prop, flag, image } = useHeroPreset(
  "split",
  props
);
</script>

<template>
  <div class="hero-preset hero-preset--split" :data-align="prop('align')">
    <div class="hero-preset__copy" :class="copy_class">
      <p v-if="eyebrow" class="hero-preset__eyebrow">{{ eyebrow }}</p>
      <h1 id="hero-title" class="hero-preset__title">{{ title }}</h1>
      <p v-if="flag('show_summary')" class="hero-preset__summary">{{ summary }}</p>
    </div>
    <HeroVisual
      class="hero-preset__visual"
      :src="image('image')"
      :alt="prop('image_alt')"
      eager
    />
  </div>
</template>
