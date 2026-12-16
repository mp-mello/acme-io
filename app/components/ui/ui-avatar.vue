<script setup lang="ts">
import { Avatar, AvatarFallback, AvatarImage } from "@ui-sdk/vue/avatar";

const props = defineProps<{
  name: string;
  src?: string;
}>();

const initials = computed(() =>
  props.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("")
);
</script>

<template>
  <Avatar class="avatar-root">
    <AvatarImage v-if="props.src" :src="props.src" :alt="props.name" />
    <AvatarFallback>
      <span aria-hidden="true">{{ initials }}</span>
      <span data-slot="visually-hidden">{{ props.name }}</span>
    </AvatarFallback>
  </Avatar>
</template>
