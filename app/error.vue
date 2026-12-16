<script setup lang="ts">
import type { NuxtError } from "#app";

const props = defineProps<{ error: NuxtError }>();
const { config, style, css_variables } = useSiteConfig();

const code = computed(() => props.error?.statusCode ?? 500);
const title = computed(() => (code.value === 404 ? "Page not found" : "Something went wrong"));
const message = computed(
  () => props.error?.statusMessage || props.error?.message || "Please try again."
);

useSeoMeta({
  title: () => `${code.value} — ${config.name}`,
  description: () => message.value,
});

function goHome() {
  clearError({ redirect: "/" });
}
</script>

<template>
  <div
    class="site-shell"
    :data-chat-style="style.variant"
    :data-color-mode="style.color_mode ?? 'system'"
    :data-density="style.density"
    :style="css_variables"
  >
    <SiteBackground />
    <main class="error-page">
      <GlassPanel class="error-page__panel">
        <p class="error-page__code">{{ code }}</p>
        <h1 class="error-page__title">{{ title }}</h1>
        <p class="error-page__message">{{ message }}</p>
        <button type="button" class="error-page__action" @click="goHome">
          Back to home
        </button>
      </GlassPanel>
    </main>
  </div>
</template>
