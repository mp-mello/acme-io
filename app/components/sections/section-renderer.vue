<script setup lang="ts">
import type { Component } from "vue";
import {
  SECTION_CATALOG_BY_ID,
  type SectionComponentName,
} from "~~/shared/section-catalog";
import type { SectionData } from "~~/shared/site";
import SectionBooking from "~/components/sections/section-booking.vue";
import SectionContact from "~/components/sections/section-contact.vue";
import SectionFaq from "~/components/sections/section-faq.vue";
import SectionGallery from "~/components/sections/section-gallery.vue";
import SectionGeneric from "~/components/sections/section-generic.vue";
import SectionHero from "~/components/sections/section-hero.vue";
import SectionPricing from "~/components/sections/section-pricing.vue";
import SectionServices from "~/components/sections/section-services.vue";
import SectionStats from "~/components/sections/section-stats.vue";
import SectionWorks from "~/components/sections/section-works.vue";

// Typed against the catalog: a new component name there fails here until it is registered.
const registry: Record<SectionComponentName, Component> = {
  SectionHero,
  SectionServices,
  SectionWorks,
  SectionGallery,
  SectionStats,
  SectionPricing,
  SectionFaq,
  SectionContact,
  SectionBooking,
  SectionGeneric,
};

const props = defineProps<{ section: SectionData; hide_title?: boolean }>();

const component = computed(() => {
  const entry = SECTION_CATALOG_BY_ID[props.section.id];
  return entry ? registry[entry.component] : SectionGeneric;
});
</script>

<template>
  <component :is="component" :section="props.section" :hide_title="props.hide_title" />
</template>
