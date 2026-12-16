<script setup lang="ts">
const { config } = useSiteConfig();
const year = new Date().getFullYear();
</script>

<template>
  <footer class="site-footer" aria-label="Legal">
    <span class="site-footer__copy">© {{ year }} {{ config.name }}</span>
    <span aria-hidden="true">·</span>
    <NuxtLink to="/privacy">Privacy</NuxtLink>
    <span aria-hidden="true">·</span>
    <NuxtLink to="/terms">Terms</NuxtLink>
  </footer>
</template>
