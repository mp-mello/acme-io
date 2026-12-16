<script setup lang="ts">
import type { SectionData } from "~~/shared/site";

const props = defineProps<{ section: SectionData; hide_title?: boolean }>();
</script>

<template>
  <SectionShell :section="props.section" :hide_title="props.hide_title">
    <SectionItems :items="props.section.items" variant="cards" />
    <div class="section__form">
      <h3 class="section__title">Request a booking</h3>
      <ChatForm kind="booking" />
    </div>
  </SectionShell>
</template>
