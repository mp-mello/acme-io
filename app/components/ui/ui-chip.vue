<script setup lang="ts">
import { Button } from "@ui-sdk/vue/button";

const props = defineProps<{
  disabled?: boolean;
  label?: string;
}>();

const emit = defineEmits<{ select: [] }>();
</script>

<template>
  <Button
    class="chip"
    :disabled="props.disabled"
    :aria-label="props.label"
    @click="emit('select')"
  >
    <slot />
  </Button>
</template>
