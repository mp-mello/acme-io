<script setup lang="ts">
const route = useRoute();
const { config } = useSiteConfig();
const { section } = useSiteContent();

const section_id = computed(() => String(route.params.id ?? ""));
const data = computed(() => section(section_id.value));

if (!data.value) {
  throw createError({ statusCode: 404, statusMessage: "Section not found" });
}

useSeoMeta({
  title: () => `${data.value?.title ?? "Section"} — ${config.name}`,
  description: () => data.value?.summary || config.description,
});
</script>

<template>
  <PageShell v-if="data" :title="data.title" :summary="data.summary">
    <SectionRenderer :section="data" hide_title />
  </PageShell>
</template>
