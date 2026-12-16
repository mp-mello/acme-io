<script setup lang="ts">
import type { SectionData } from "~~/shared/site";

interface PricingItem {
  name?: string;
  price?: number | string;
  unit?: string;
  meta?: string;
}

interface PricingData {
  title?: string;
  summary?: string;
  items?: PricingItem[];
}

const data = usePageData<PricingData>();

const section = computed<SectionData | null>(() => {
  if (!data?.items?.length) return null;
  return {
    id: "pricing",
    title: data.title ?? "Pricing",
    summary: data.summary ?? "",
    html: "",
    source: "generated",
    items: data.items.map((item) => ({
      title: item.name ?? "",
      meta:
        item.meta ??
        [item.price, item.unit].filter((part) => part !== undefined && part !== "").join(" "),
    })),
  };
});
</script>

<template>
  <SectionPricing v-if="section" :section="section" hide-title />
  <p v-else class="content-empty">No pricing data.</p>
</template>
