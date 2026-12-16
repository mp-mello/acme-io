<script setup lang="ts">
import type { ComputedRef } from "vue";
import type { SectionData } from "~~/shared/site";

const props = defineProps<{
  section: SectionData;
  hide_title?: boolean;
}>();

const page_title = inject<ComputedRef<string> | null>("mello-page-title", null);
const hide_section_title = computed(
  () =>
    props.hide_title ||
    (page_title?.value?.trim().toLowerCase() === props.section.title.trim().toLowerCase())
);
</script>

<template>
  <GlassPanel class="section">
    <h2 v-if="!hide_section_title" class="section__title">{{ props.section.title }}</h2>
    <p v-if="props.section.summary" class="section__summary">{{ props.section.summary }}</p>
    <div
      v-if="props.section.html"
      class="section__body rich-prose"
      v-html="props.section.html" />
    <slot />
  </GlassPanel>
</template>
