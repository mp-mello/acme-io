<script setup lang="ts">
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogTitle,
  createDialogController,
} from "@ui-sdk/vue/dialog";
import type { SectionData } from "~~/shared/site";

const props = defineProps<{ section: SectionData; hide_title?: boolean }>();

const controller = createDialogController();
const images = computed(() => props.section.items.filter((item) => item.image));
const active = ref(0);
const active_item = computed(() => images.value[active.value]);

function imageIndex(index: number): number {
  const item = props.section.items[index];
  return images.value.findIndex(
    (candidate) => candidate.image === item?.image && candidate.title === item?.title
  );
}

function open(index: number) {
  const target = imageIndex(index);
  if (target < 0) return;
  active.value = target;
  void controller.open();
}

function step(delta: number) {
  if (images.value.length < 2) return;
  active.value = (active.value + delta + images.value.length) % images.value.length;
}
</script>

<template>
  <SectionShell :section="props.section" :hide_title="props.hide_title">
    <ul v-if="props.section.items.length" class="section__items" data-variant="gallery">
      <li v-for="(item, index) in props.section.items" :key="item.title" class="section__item">
        <button
          v-if="item.image"
          type="button"
          class="gallery-thumb"
          :aria-label="`View ${item.title}`"
          @click="open(index)"
        >
          <img :src="item.image" alt="" loading="lazy" />
        </button>
        <h3 class="section__item-title">{{ item.title }}</h3>
        <p v-if="item.meta" class="section__item-meta">{{ item.meta }}</p>
        <p v-if="item.body_html" class="section__item-body" v-html="item.body_html" />
      </li>
    </ul>

    <Dialog :controller="controller">
      <DialogBackdrop class="gallery-lightbox__backdrop" />
      <DialogContent
        class="gallery-lightbox"
        @keydown.left.prevent="step(-1)"
        @keydown.right.prevent="step(1)"
      >
        <DialogTitle class="gallery-lightbox__title">
          {{ active_item?.title ?? "Gallery" }}
        </DialogTitle>
        <img
          v-if="active_item?.image"
          class="gallery-lightbox__image"
          :src="active_item.image"
          :alt="active_item.title"
        />
        <div class="gallery-lightbox__actions">
          <button
            v-if="images.length > 1"
            type="button"
            aria-label="Previous image"
            @click="step(-1)"
          >
            Previous
          </button>
          <button v-if="images.length > 1" type="button" aria-label="Next image" @click="step(1)">
            Next
          </button>
          <DialogClose class="gallery-lightbox__close">Close</DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  </SectionShell>
</template>
