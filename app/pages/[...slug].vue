<script setup lang="ts">
import { sectionTitle } from "~~/shared/site";

const route = useRoute();
const { config } = useSiteConfig();
const { content } = useSiteContent();
const mdc_components = useMdcComponents();

const slug = computed(() => {
  const param = route.params.slug;
  return Array.isArray(param) ? param.join("/") : String(param ?? "");
});

const page = computed(() => content.pages.find((candidate) => candidate.slug === slug.value));

if (!page.value) {
  const not_found = { statusCode: 404, statusMessage: "Page not found" };
  // On the server this fails the prerender; in the SPA it must replace the view,
  // otherwise the previous page stays visible at the new URL.
  if (import.meta.server) throw createError(not_found);
  showError(not_found);
}

if (page.value) providePageData(page.value.data);

useSeoMeta({
  title: () => `${page.value?.title ?? "Page"} — ${config.name}`,
  description: () => page.value?.summary || config.description,
});

interface Crumb {
  label: string;
  to: string;
  current: boolean;
  exists: boolean;
}

const breadcrumbs = computed<Crumb[]>(() => {
  if (!page.value) return [];
  const segments = page.value.slug.split("/");
  return segments.map((segment, index) => {
    const path = `/${segments.slice(0, index + 1).join("/")}`;
    const match = content.pages.find((candidate) => candidate.path === path);
    return {
      label: match?.nav_label || match?.title || sectionTitle(segment),
      to: path,
      current: index === segments.length - 1,
      exists: Boolean(match),
    };
  });
});

const children = computed(() => {
  if (!page.value) return [];
  const prefix = `${page.value.slug}/`;
  return content.pages.filter(
    (candidate) =>
      candidate.slug.startsWith(prefix) &&
      !candidate.slug.slice(prefix.length).includes("/") &&
      candidate.nav &&
      !candidate.hidden,
  );
});
</script>

<template>
  <PageShell v-if="page" :title="page.title" :summary="page.summary">
    <nav v-if="breadcrumbs.length > 1" class="breadcrumbs" aria-label="Breadcrumb">
      <ol>
        <li v-for="crumb in breadcrumbs" :key="crumb.to">
          <NuxtLink v-if="!crumb.current && crumb.exists" :to="crumb.to">{{ crumb.label }}</NuxtLink>
          <span v-else :aria-current="crumb.current ? 'page' : undefined">{{ crumb.label }}</span>
        </li>
      </ol>
    </nav>

    <div v-if="page.mdc" class="page-prose rich-prose">
      <MDCRenderer
        :body="page.mdc"
        :data="page.data"
        :components="mdc_components" />
    </div>

    <section v-if="children.length" class="page-children">
      <h2>In this section</h2>
      <ul>
        <li v-for="child in children" :key="child.path">
          <NuxtLink :to="child.path">{{ child.nav_label || child.title }}</NuxtLink>
          <p v-if="child.summary">{{ child.summary }}</p>
        </li>
      </ul>
    </section>
  </PageShell>
</template>
