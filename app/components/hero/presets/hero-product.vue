<script setup lang="ts">
import type { HeroPresetSurfaceProps } from "~~/shared/hero-presets";

const props = defineProps<HeroPresetSurfaceProps>();
const { title, summary, eyebrow, copy_class, prop, flag, image } = useHeroPreset(
  "product",
  props
);
</script>

<template>
  <div class="hero-preset hero-preset--product">
    <div class="hero-preset__copy" :class="copy_class">
      <p v-if="eyebrow" class="hero-preset__eyebrow">{{ eyebrow }}</p>
      <h1 id="hero-title" class="hero-preset__title">{{ title }}</h1>
      <p v-if="flag('show_summary')" class="hero-preset__summary">{{ summary }}</p>
      <p v-if="prop('price')" class="hero-preset__price">{{ prop("price") }}</p>
      <div v-if="prop('cta_label')" class="hero-preset__actions">
        <a v-if="prop('cta_href')" class="hero-preset__cta" :href="prop('cta_href')">
          {{ prop("cta_label") }}
        </a>
        <span v-else class="hero-preset__cta">{{ prop("cta_label") }}</span>
      </div>
    </div>
    <HeroVisual
      class="hero-preset__visual"
      :src="image('image')"
      :alt="prop('image_alt')"
      eager
    />
  </div>
</template>
