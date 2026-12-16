<script setup lang="ts">
import { PAGE_TITLES } from "~~/shared/site";

const { config } = useSiteConfig();
const { sectionsForPage } = useSiteContent();

const sections = sectionsForPage("/terms");
const summary = computed(() => (sections.length ? undefined : config.description));

useSeoMeta({
  title: () => `${PAGE_TITLES["/terms"]} — ${config.name}`,
  description: () => summary.value,
});
</script>

<template>
  <PageShell :title="PAGE_TITLES['/terms']" :summary="summary">
    <SectionRenderer v-for="section in sections" :key="section.id" :section="section" />
  </PageShell>
</template>
