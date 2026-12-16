<script setup lang="ts">
import type { SectionData, SiteContentCard } from "~~/shared/site";

const props = defineProps<{ card: SiteContentCard; intent?: string | null }>();

const { content } = useSiteContent();

const body_html = computed(() =>
  props.card.body_markdown ? renderMarkdown(props.card.body_markdown) : ""
);

const form_kind = computed(() =>
  props.card.kind === "booking_form"
    ? "booking"
    : props.card.kind === "contact_form"
      ? "contact"
      : null
);

const section = computed<SectionData | null>(() =>
  props.intent ? content.sections[props.intent] ?? null : null
);
</script>

<template>
  <div class="chat-card">
    <h3 v-if="props.card.title" class="chat-card__title">{{ props.card.title }}</h3>

    <div v-if="body_html && !section?.items.length" class="section__body" v-html="body_html" />

    <SectionItems v-if="section?.items.length" :items="section.items" variant="cards" />

    <MediaAnswerCard
      v-if="props.card.media_refs?.length"
      :media_refs="props.card.media_refs"
    />

    <ChatForm v-if="form_kind" :kind="form_kind" />

    <div v-if="props.card.actions?.length" class="chat-card__actions">
      <a
        v-for="action in props.card.actions"
        :key="action.label"
        class="chat-card__action"
        :data-variant="action.variant ?? 'secondary'"
        :href="action.url"
      >
        {{ action.label }}
      </a>
    </div>
  </div>
</template>
