<script setup lang="ts">
const route = useRoute();
const { config, site_url } = useSiteConfig();
const { content } = useSiteContent();

const article = computed(() =>
  content.articles.find((candidate) => candidate.slug === String(route.params.slug ?? ""))
);

if (!article.value) {
  throw createError({ statusCode: 404, statusMessage: "Article not found" });
}

const article_url = computed(() =>
  site_url && article.value ? `${site_url}/articles/${article.value.slug}` : ""
);

const cover_url = computed(() => {
  const cover = article.value?.cover_image;
  if (!cover) return "";
  if (/^https?:\/\//.test(cover) || !site_url) return cover;
  return `${site_url}${cover.startsWith("/") ? "" : "/"}${cover}`;
});

const display_date = computed(() => {
  if (!article.value?.date) return "";
  return new Date(`${article.value.date}T00:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
});

const author = computed(() => article.value?.author || config.name);

useSeoMeta({
  title: () => `${article.value?.title ?? "Article"} — ${config.name}`,
  description: () => article.value?.summary || config.description,
  ogType: "article",
  articleAuthor: () => [author.value],
  articlePublishedTime: () => article.value?.date || undefined,
});

const structured_data = computed(() => ({
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: article.value?.title,
  description: article.value?.summary,
  ...(article.value?.date ? { datePublished: article.value.date } : {}),
  author: { "@type": "Organization", name: author.value },
  ...(cover_url.value ? { image: cover_url.value } : {}),
  ...(article_url.value ? { mainEntityOfPage: article_url.value } : {}),
}));

useHead(() => ({
  script: [
    {
      type: "application/ld+json",
      innerHTML: JSON.stringify(structured_data.value),
    },
  ],
}));
</script>

<template>
  <PageShell
    v-if="article"
    :title="article.title"
    :summary="article.summary"
  >
    <div class="article-meta">
      <NuxtLink to="/articles" class="chip">All articles</NuxtLink>
      <span v-if="display_date">{{ display_date }}</span>
      <span v-if="display_date" aria-hidden="true">·</span>
      <span>{{ author }}</span>
      <span aria-hidden="true">·</span>
      <span>{{ article.reading_minutes }} min read</span>
    </div>

    <NuxtImg
      v-if="article.cover_image"
      class="article-cover"
      :src="article.cover_image"
      width="1280"
      height="720"
      densities="1x"
      loading="eager"
      alt=""
    />

    <article class="article-body page-prose rich-prose" v-html="article.html" />

    <div v-if="article.tags.length" class="article-card__tags article-footer">
      <span v-for="tag in article.tags" :key="tag" class="article-card__tag">{{ tag }}</span>
    </div>
  </PageShell>
</template>
