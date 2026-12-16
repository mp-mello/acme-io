<script setup lang="ts">
import { isAbsoluteUrl } from "~~/shared/site";

// One image slot for every hero preset: Bunny-optimized for repo-relative paths,
// a plain <img> for absolute URLs (same rule as hero-zone.vue), and a gradient
// placeholder when the media is missing or fails to load.
const props = withDefaults(
  defineProps<{
    src?: string;
    alt?: string;
    eager?: boolean;
    width?: number;
    height?: number;
  }>(),
  {
    src: "",
    alt: "",
    eager: false,
    width: 1200,
    height: 900,
  }
);

const failed = ref(false);
const absolute = computed(() => isAbsoluteUrl(props.src));
const usable = computed(() => Boolean(props.src) && !failed.value);
</script>

<template>
  <div class="hero-visual">
    <img
      v-if="usable && absolute"
      :src="props.src"
      :alt="props.alt"
      :width="props.width"
      :height="props.height"
      :loading="props.eager ? 'eager' : 'lazy'"
      decoding="async"
      @error="failed = true"
    />
    <NuxtImg
      v-else-if="usable"
      :src="props.src"
      :alt="props.alt"
      :width="props.width"
      :height="props.height"
      densities="1x"
      :loading="props.eager ? 'eager' : 'lazy'"
      decoding="async"
      @error="failed = true"
    />
    <div v-else class="hero-visual__fallback" aria-hidden="true" />
  </div>
</template>
