<script setup lang="ts">
const route = useRoute();
const is_page_route = computed(() => route.path !== "/");
</script>

<template>
  <div class="app-zones">
    <HeroZone />
    <MenuZone />
    <PageOverlayZone>
      <NuxtPage />
    </PageOverlayZone>
    <ChatZone
      :inert="is_page_route"
      :aria-hidden="is_page_route ? 'true' : undefined" />
  </div>
</template>
