<script setup lang="ts">
import type { SectionData } from "~~/shared/site";

const props = defineProps<{ section: SectionData; hide_title?: boolean }>();
</script>

<template>
  <SectionShell :section="props.section" :hide_title="props.hide_title" class="section--hero">
    <SectionItems :items="props.section.items" variant="cards" />
  </SectionShell>
</template>
