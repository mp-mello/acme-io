<script setup lang="ts">
const { config } = useSiteConfig();

useSeoMeta({
  title: () => `${config.name} — ${config.description}`,
  description: () => config.description,
  ogTitle: () => config.name,
  ogDescription: () => config.description,
});
</script>

<template>
  <span />
</template>
