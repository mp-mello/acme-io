<script setup lang="ts">
import type { HeroPresetSurfaceProps } from "~~/shared/hero-presets";
import { MAX_QUESTION_LENGTH } from "~~/shared/site";

const props = defineProps<HeroPresetSurfaceProps>();
const { title, summary, eyebrow, copy_class, prop, flag } = useHeroPreset("ask", props);
const { ask, busy, unavailable } = useSiteChat();

const question = ref("");

async function submit() {
  const value = question.value.trim();
  if (!value || busy.value || unavailable.value) return;
  question.value = "";
  await ask(value);
}
</script>

<template>
  <div class="hero-preset hero-preset--ask">
    <div class="hero-preset__copy" :class="copy_class">
      <p v-if="eyebrow" class="hero-preset__eyebrow">{{ eyebrow }}</p>
      <h1 id="hero-title" class="hero-preset__title">{{ title }}</h1>
      <p v-if="flag('show_summary')" class="hero-preset__summary">{{ summary }}</p>
    </div>
    <form class="hero-preset__ask" role="search" @submit.prevent="submit">
      <label class="visually-hidden" for="hero-ask-input">Ask this site a question</label>
      <input
        id="hero-ask-input"
        v-model="question"
        class="hero-preset__ask-input"
        type="text"
        name="question"
        autocomplete="off"
        :placeholder="prop('placeholder')"
        :maxlength="MAX_QUESTION_LENGTH"
        :disabled="unavailable"
      />
      <button
        class="hero-preset__cta"
        type="submit"
        :disabled="busy || unavailable || !question.trim()"
        data-agent-confirm="Sends a chat message that the site stores"
      >
        {{ prop("button_label") }}
      </button>
    </form>
    <p v-if="unavailable" class="hero-preset__note" role="status">
      Chat is unavailable on this build.
    </p>
  </div>
</template>
