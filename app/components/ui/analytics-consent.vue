<script setup lang="ts">
import type { AnalyticsBridge } from "~~/shared/analytics";

const analytics = useNuxtApp().$analytics as AnalyticsBridge | undefined;

const show = computed(() => Boolean(analytics?.enabled) && analytics?.choice === null);
</script>

<template>
  <aside v-if="show" class="analytics-consent" aria-label="Analytics choice">
    <p class="analytics-consent__text">
      We use first-party analytics to understand visits. No ads, no selling data.
      <NuxtLink to="/privacy">Privacy</NuxtLink>.
    </p>
    <div class="analytics-consent__actions">
      <button type="button" class="analytics-consent__decline" @click="analytics?.decline()">
        Decline
      </button>
      <button type="button" class="analytics-consent__accept" @click="analytics?.accept()">
        Accept
      </button>
    </div>
  </aside>
</template>
