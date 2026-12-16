<script setup lang="ts">
import type { HeroPresetSurfaceProps } from "~~/shared/hero-presets";

const props = defineProps<HeroPresetSurfaceProps>();
const { title, summary, eyebrow, copy_class, prop, flag } = useHeroPreset("stats", props);

const stats = computed(() =>
  [1, 2, 3]
    .map((index) => ({
      value: prop(`stat_${index}_value`),
      label: prop(`stat_${index}_label`),
    }))
    .filter((stat) => stat.value || stat.label)
);
</script>

<template>
  <div class="hero-preset hero-preset--stats">
    <div class="hero-preset__copy" :class="copy_class">
      <p v-if="eyebrow" class="hero-preset__eyebrow">{{ eyebrow }}</p>
      <h1 id="hero-title" class="hero-preset__title">{{ title }}</h1>
      <p v-if="flag('show_summary')" class="hero-preset__summary">{{ summary }}</p>
      <div v-if="stats.length" class="hero-preset__stats">
        <div v-for="(stat, index) in stats" :key="index" class="hero-preset__stat">
          <span class="hero-preset__stat-value">{{ stat.value }}</span>
          <span class="hero-preset__stat-label">{{ stat.label }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
