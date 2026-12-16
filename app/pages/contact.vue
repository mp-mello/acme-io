<script setup lang="ts">
import { PAGE_TITLES } from "~~/shared/site";

const { config } = useSiteConfig();
const { sectionsForPage } = useSiteContent();

const sections = sectionsForPage("/contact");
const summary = computed(() => (sections.length ? undefined : config.description));

useSeoMeta({
  title: () => `${PAGE_TITLES["/contact"]} — ${config.name}`,
  description: () => summary.value,
});
</script>

<template>
  <PageShell :title="PAGE_TITLES['/contact']" :summary="summary">
    <SectionRenderer v-for="section in sections" :key="section.id" :section="section" />
  </PageShell>
</template>
