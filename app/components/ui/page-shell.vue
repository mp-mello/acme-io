<script setup lang="ts">
const props = defineProps<{
  title: string;
  summary?: string;
  eyebrow?: string;
}>();

const route = useRoute();
const { config, site_url } = useSiteConfig();

const page_url = computed(() => (site_url ? `${site_url}${route.path}` : ""));
provide("mello-page-title", computed(() => props.title));

const structured_data = computed(() => ({
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: props.title,
  ...(props.summary ? { description: props.summary } : {}),
  ...(page_url.value ? { url: page_url.value } : {}),
  isPartOf: {
    "@type": "WebSite",
    name: config.name,
    ...(site_url ? { url: site_url } : {}),
  },
}));

useHead(() => ({
  link: page_url.value ? [{ rel: "canonical", href: page_url.value }] : [],
  meta: page_url.value ? [{ property: "og:url", content: page_url.value }] : [],
  script: [
    {
      type: "application/ld+json",
      innerHTML: JSON.stringify(structured_data.value),
    },
  ],
}));
</script>

<template>
  <div class="page">
    <div class="page__inner">
      <header
        class="page__header"
        :class="{ 'page__header--lead': Boolean(props.summary) }">
        <p v-if="props.eyebrow" class="page__eyebrow">{{ props.eyebrow }}</p>
        <h1 class="page__title">{{ props.title }}</h1>
        <p v-if="props.summary" class="page__summary">{{ props.summary }}</p>
      </header>
      <div class="page__body">
        <slot />
      </div>
    </div>
  </div>
</template>
