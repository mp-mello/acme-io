import { mountSuspended } from "@nuxt/test-utils/runtime";
import { defineComponent, h } from "vue";
import { expect, test } from "vitest";
import ChatThread from "~/components/chat/chat-thread.vue";
import { useSiteChat, type ChatMessage } from "~/composables/use-site-chat";

const Harness = defineComponent({
  setup() {
    const { messages } = useSiteChat();
    messages.value = [
      {
        id: "user_1",
        role: "user",
        text: "original question",
        cards: [],
        chips: [],
        tier: null,
        intent: null,
        pending: false,
        streaming: false,
        error: null,
      },
      {
        id: "assistant_1",
        role: "assistant",
        text: "",
        cards: [],
        chips: [],
        tier: null,
        intent: null,
        pending: false,
        streaming: false,
        error: "Chat is unavailable right now. Please try again in a moment.",
      },
    ] satisfies ChatMessage[];

    return () => h(ChatThread);
  },
});

test("retry replaces the failed answer without duplicating the user message", async () => {
  const wrapper = await mountSuspended(Harness);

  await wrapper.find(".chat-message__retry").trigger("click");
  await new Promise((resolve) => setTimeout(resolve, 50));

  expect(wrapper.findAll('.chat-message[data-role="user"]')).toHaveLength(1);
  expect(wrapper.findAll('.chat-message[data-role="assistant"]')).toHaveLength(1);
  expect(wrapper.find(".chat-message__retry").exists()).toBe(true);
});
