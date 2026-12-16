<script setup lang="ts">
import { PAGE_TITLES } from "~~/shared/site";

const { config } = useSiteConfig();
const { sectionsForPage } = useSiteContent();

const sections = sectionsForPage("/publishing");
const summary = computed(() => (sections.length ? undefined : config.description));

useSeoMeta({
  title: () => `${PAGE_TITLES["/publishing"]} — ${config.name}`,
  description: () => summary.value,
});
</script>

<template>
  <PageShell :title="PAGE_TITLES['/publishing']" :summary="summary">
    <SectionRenderer v-for="section in sections" :key="section.id" :section="section" />
  </PageShell>
</template>
