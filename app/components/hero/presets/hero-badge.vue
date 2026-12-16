<script setup lang="ts">
import type { HeroPresetSurfaceProps } from "~~/shared/hero-presets";

const props = defineProps<HeroPresetSurfaceProps>();
const { title, summary, eyebrow, copy_class, prop, flag } = useHeroPreset("badge", props);
</script>

<template>
  <div class="hero-preset hero-preset--badge">
    <div class="hero-preset__copy" :class="copy_class">
      <p v-if="eyebrow" class="hero-preset__eyebrow">{{ eyebrow }}</p>
      <a v-if="prop('badge_href')" class="hero-preset__badge" :href="prop('badge_href')">
        {{ prop("badge_label") }}
      </a>
      <span v-else-if="prop('badge_label')" class="hero-preset__badge">
        {{ prop("badge_label") }}
      </span>
      <h1 id="hero-title" class="hero-preset__title">{{ title }}</h1>
      <p v-if="flag('show_summary')" class="hero-preset__summary">{{ summary }}</p>
    </div>
  </div>
</template>
