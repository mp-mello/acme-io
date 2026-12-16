<script setup lang="ts">
import type { SectionData } from "~~/shared/site";

const props = defineProps<{ section: SectionData; hide_title?: boolean }>();

const { content } = useSiteContent();

const faq_schema = computed(() => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: content.faq.map((entry) => ({
    "@type": "Question",
    name: entry.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: entry.answer_markdown,
    },
  })),
}));

useHead(() => ({
  script: content.faq.length
    ? [{ type: "application/ld+json", innerHTML: JSON.stringify(faq_schema.value) }]
    : [],
}));
</script>

<template>
  <SectionShell :section="props.section" :hide_title="props.hide_title">
    <ul v-if="content.faq.length" class="faq-list">
      <li v-for="entry in content.faq" :key="entry.question" class="faq-item">
        <h3 class="faq-item__question">{{ entry.question }}</h3>
        <div class="faq-item__answer rich-prose" v-html="entry.answer_html" />
      </li>
    </ul>
    <p v-else class="section__summary">
      Add questions to content/faq.md as <code>## Question</code> headings.
    </p>
  </SectionShell>
</template>
