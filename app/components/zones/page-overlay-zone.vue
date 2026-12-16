<script setup lang="ts">
import Dismiss24Regular from "@vicons/fluent/es/Dismiss24Regular";
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@ui-sdk/vue/dialog";
import { PAGE_TITLES, type PageRoute } from "~~/shared/site";

const route = useRoute();
const router = useRouter();
const { content } = useSiteContent();

const animate = ref(false);
const overlay_open = ref(route.path !== "/");
const entering = ref(false);
const page_body = useTemplateRef<HTMLElement>("page_body");

function resetPageScroll() {
  const apply = () => {
    if (page_body.value) page_body.value.scrollTop = 0;
  };
  apply();
  nextTick(() => {
    apply();
    if (!import.meta.client) return;
    requestAnimationFrame(() => {
      apply();
      window.setTimeout(apply, 0);
    });
  });
}
let enter_timer: ReturnType<typeof setTimeout> | null = null;
let pending_close = false;

function playEnter() {
  entering.value = true;
  if (enter_timer) clearTimeout(enter_timer);
  enter_timer = setTimeout(() => {
    entering.value = false;
    enter_timer = null;
  }, 340);
}

function stopEnter() {
  entering.value = false;
  if (enter_timer) clearTimeout(enter_timer);
  enter_timer = null;
}

onBeforeUnmount(stopEnter);

// The first page view may already be open in SSR. Only animate once the route
// actually changes, so hydration never replays the enter transition.
watch(
  () => route.path,
  (path, previous) => {
    if (path !== "/") {
      const opening = !overlay_open.value;
      overlay_open.value = true;
      pending_close = false;
      animate.value = true;
      if (opening) playEnter();
    } else if (!pending_close) {
      overlay_open.value = false;
    }

    // Every page opens at the top, even while the overlay stays mounted.
    if (path !== "/" && path !== previous) resetPageScroll();
  },
  { flush: "post" }
);

watch(page_body, (element) => {
  if (element) element.scrollTop = 0;
});

function onOpenChange(open: boolean) {
  if (open) {
    overlay_open.value = true;
    return;
  }
  if (!overlay_open.value) return;
  // Close the sheet first; the route changes after it finishes so the old
  // page stays visible through the exit animation.
  stopEnter();
  overlay_open.value = false;
  pending_close = route.path !== "/";
}

function onOpenChangeComplete(open: boolean) {
  if (open) {
    resetPageScroll();
    return;
  }
  if (!pending_close) return;
  pending_close = false;
  router.push({
    path: "/",
    query: route.query.chat === "mock" ? { chat: "mock" } : {},
  });
}

const title = computed(() => {
  const section = content.sections[String(route.params.id ?? "")];
  if (section) return section.title;
  const content_page = content.pages.find((candidate) => candidate.path === route.path);
  if (content_page) return content_page.title;
  const page = (Object.keys(PAGE_TITLES) as PageRoute[]).find(
    (candidate) => candidate === route.path
  );
  return page ? PAGE_TITLES[page] : "Page";
});
</script>

<template>
  <Dialog
    :open="overlay_open"
    @open-change="onOpenChange"
    @open-change-complete="onOpenChangeComplete">
    <DialogBackdrop class="page-overlay__backdrop" :data-animate="animate ? '' : undefined" />
    <DialogContent keep-mounted class="page-overlay__content">
      <div class="page-overlay__sheet" :data-entering="entering ? '' : undefined">
        <DialogTitle>
          <span data-slot="visually-hidden">{{ title }}</span>
        </DialogTitle>
        <DialogClose class="page-overlay__close" aria-label="Close page">
          <Dismiss24Regular class="page-overlay__close-icon" aria-hidden="true" />
          <span data-slot="visually-hidden">Close page</span>
        </DialogClose>
        <div ref="page_body" class="page-overlay__body">
          <slot />
        </div>
      </div>
    </DialogContent>
  </Dialog>
</template>
