<script setup lang="ts">
import type { HeroPresetSurfaceProps } from "~~/shared/hero-presets";

const props = defineProps<HeroPresetSurfaceProps>();
const { title, summary, eyebrow, copy_class, images, flag } = useHeroPreset("gallery", props);

const gallery_images = computed(() => images().slice(0, 6));
</script>

<template>
  <div class="hero-preset hero-preset--gallery">
    <div class="hero-preset__copy" :class="copy_class">
      <p v-if="eyebrow" class="hero-preset__eyebrow">{{ eyebrow }}</p>
      <h1 id="hero-title" class="hero-preset__title">{{ title }}</h1>
      <p v-if="flag('show_summary')" class="hero-preset__summary">{{ summary }}</p>
    </div>
    <div v-if="gallery_images.length" class="hero-preset__gallery">
      <HeroVisual
        v-for="(entry, index) in gallery_images"
        :key="`${entry}-${index}`"
        class="hero-preset__gallery-item"
        :src="entry"
        :width="640"
        :height="480"
      />
    </div>
  </div>
</template>
