<script setup lang="ts">
import type { HeroPresetSurfaceProps } from "~~/shared/hero-presets";

const props = defineProps<HeroPresetSurfaceProps>();
const { title, summary, eyebrow, copy_class, prop, flag, image } = useHeroPreset(
  "showcase",
  props
);
</script>

<template>
  <div class="hero-preset hero-preset--showcase">
    <div class="hero-preset__copy" :class="copy_class">
      <p v-if="eyebrow" class="hero-preset__eyebrow">{{ eyebrow }}</p>
      <h1 id="hero-title" class="hero-preset__title">{{ title }}</h1>
      <p v-if="flag('show_summary')" class="hero-preset__summary">{{ summary }}</p>
    </div>
    <HeroVisual
      class="hero-preset__showcase"
      :src="image('image')"
      :alt="prop('image_alt')"
      eager
      :width="1440"
      :height="900"
    />
  </div>
</template>
