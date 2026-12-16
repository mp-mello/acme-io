<script setup lang="ts">
import type { SectionData } from "~~/shared/site";

interface GalleryItem {
  title?: string;
  image?: string;
  meta?: string;
}

interface GalleryData {
  title?: string;
  summary?: string;
  items?: GalleryItem[];
}

const data = usePageData<GalleryData>();

const section = computed<SectionData | null>(() => {
  if (!data?.items?.length) return null;
  return {
    id: "gallery",
    title: data.title ?? "Gallery",
    summary: data.summary ?? "",
    html: "",
    source: "generated",
    items: data.items.map((item) => ({
      title: item.title ?? "",
      image: item.image,
      meta: item.meta,
    })),
  };
});
</script>

<template>
  <SectionGallery v-if="section" :section="section" hide-title />
  <p v-else class="content-empty">No gallery data.</p>
</template>
