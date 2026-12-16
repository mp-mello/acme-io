<script setup lang="ts">
import { PAGE_TITLES } from "~~/shared/site";

const { config } = useSiteConfig();
const { sectionsForPage } = useSiteContent();

const sections = sectionsForPage("/how-it-works");
const summary = computed(() => (sections.length ? undefined : config.description));

useSeoMeta({
  title: () => `${PAGE_TITLES["/how-it-works"]} — ${config.name}`,
  description: () => summary.value,
});
</script>

<template>
  <PageShell :title="PAGE_TITLES['/how-it-works']" :summary="summary">
    <SectionRenderer v-for="section in sections" :key="section.id" :section="section" />
  </PageShell>
</template>
