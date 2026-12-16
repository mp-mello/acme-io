<script setup lang="ts">
const { config } = useSiteConfig();
const { content } = useSiteContent();

useSeoMeta({
  title: () => `Articles — ${config.name}`,
  description: () => `Guides for building, customizing and publishing your Mello site.`,
});
</script>

<template>
  <PageShell
    title="Articles"
    summary="Step-by-step guides for building, customizing and publishing your Mello site."
  >
    <ul v-if="content.articles.length" class="article-list">
      <li v-for="article in content.articles" :key="article.slug" class="article-card">
        <NuxtLink :to="`/articles/${article.slug}`" class="article-card__link">
          <NuxtImg
            v-if="article.cover_image"
            class="article-card__cover"
            :src="article.cover_image"
            width="640"
            height="480"
            densities="1x"
            loading="lazy"
            alt=""
          />
          <div class="article-card__body">
            <p class="article-card__meta">
              <time v-if="article.date" :datetime="article.date">{{ article.date }}</time>
              <span v-if="article.date" aria-hidden="true">·</span>
              {{ article.reading_minutes }} min read
            </p>
            <h2 class="article-card__title">{{ article.title }}</h2>
            <p class="article-card__summary">{{ article.summary }}</p>
            <div v-if="article.tags.length" class="article-card__tags">
              <span v-for="tag in article.tags" :key="tag" class="article-card__tag">
                {{ tag }}
              </span>
            </div>
          </div>
        </NuxtLink>
      </li>
    </ul>
    <p v-else class="section__summary">
      No articles yet. Add markdown files to <code>content/articles/</code>.
    </p>
  </PageShell>
</template>
