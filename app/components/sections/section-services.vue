<script setup lang="ts">
import type { SectionData } from "~~/shared/site";

const props = defineProps<{ section: SectionData; hide_title?: boolean }>();
</script>

<template>
  <SectionShell :section="props.section" :hide_title="props.hide_title">
    <SectionItems :items="props.section.items" variant="services" />
  </SectionShell>
</template>
