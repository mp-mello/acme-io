<script setup lang="ts">
import type { SectionItem } from "~~/shared/site";

const props = defineProps<{
  items: SectionItem[];
  variant?: "cards" | "services" | "works" | "gallery" | "stats" | "pricing";
}>();
</script>

<template>
  <ul v-if="props.items.length" class="section__items" :data-variant="props.variant ?? 'cards'">
    <li v-for="item in props.items" :key="item.title" class="section__item">
      <img v-if="item.image" :src="item.image" :alt="item.title" loading="lazy" />
      <h3 class="section__item-title">{{ item.title }}</h3>
      <p v-if="item.meta" class="section__item-meta">{{ item.meta }}</p>
      <p v-if="item.body_html" class="section__item-body" v-html="item.body_html" />
      <a v-if="item.href" class="section__item-link" :href="item.href">Learn more</a>
    </li>
  </ul>
</template>
