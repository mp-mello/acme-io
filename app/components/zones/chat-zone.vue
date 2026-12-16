<script setup lang="ts">
import { Popover, PopoverContent } from "@ui-sdk/vue/popover";

const { messages, panel_open } = useSiteChat();
const composer = useTemplateRef<HTMLElement>("composer");

function onOpenChange(
  open: boolean,
  details?: { reason?: string; event?: Event; cancel?: () => void }
) {
  const target = details?.event?.target;
  const pressed_composer =
    target instanceof Node && composer.value?.contains(target);

  if (!open && pressed_composer) {
    details?.cancel?.();
    return;
  }

  panel_open.value = open;
}
</script>

<template>
  <div class="chat-zone">
    <div ref="composer" class="chat-zone__composer">
      <ChatComposer />
    </div>
    <SiteFooter />

    <Popover :open="messages.length > 0 && panel_open" @open-change="onOpenChange">
      <PopoverContent
        :anchor="composer"
        side="top"
        align="center"
        :side-offset="8"
        class="chat-popover"
      >
        <ChatThread />
      </PopoverContent>
    </Popover>
  </div>
</template>
