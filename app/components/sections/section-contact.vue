<script setup lang="ts">
import type { SectionData } from "~~/shared/site";

const props = defineProps<{ section: SectionData; hide_title?: boolean }>();
</script>

<template>
  <SectionShell :section="props.section" :hide_title="props.hide_title">
    <SectionItems :items="props.section.items" variant="cards" />
    <div class="section__form">
      <h3 class="section__title">Send a message</h3>
      <ChatForm kind="contact" />
    </div>
    <div class="chat-card__actions">
      <NuxtLink class="chat-card__action" data-variant="primary" to="/">
        Ask a question
      </NuxtLink>
    </div>
  </SectionShell>
</template>
