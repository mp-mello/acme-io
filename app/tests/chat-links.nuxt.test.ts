import { mountSuspended } from "@nuxt/test-utils/runtime";
import { expect, test } from "vitest";
import ChatThread from "~/components/chat/chat-thread.vue";
import { useSiteChat, type ChatMessage } from "~/composables/use-site-chat";

function messageWithActions(): ChatMessage {
  return {
    id: "assistant_links",
    role: "assistant",
    text: "",
    cards: [
      {
        kind: "answer_card",
        title: "Links",
        actions: [
          { label: "Internal", url: "/how-it-works" },
          { label: "External", url: "https://example.com/page" },
        ],
      },
    ],
    chips: [],
    tier: "L0",
    intent: null,
    pending: false,
    streaming: false,
    error: null,
  } satisfies ChatMessage;
}

test("internal links inside chat navigate in the app, external links are left alone", async () => {
  const { messages } = useSiteChat();
  messages.value = [messageWithActions()];

  const wrapper = await mountSuspended(ChatThread);

  const internal = wrapper.find('a[href="/how-it-works"]').element as HTMLAnchorElement;
  const internal_event = new MouseEvent("click", { bubbles: true, cancelable: true, button: 0 });
  internal.dispatchEvent(internal_event);
  expect(internal_event.defaultPrevented).toBe(true);

  const external = wrapper.find('a[href="https://example.com/page"]').element as HTMLAnchorElement;
  const external_event = new MouseEvent("click", { bubbles: true, cancelable: true, button: 0 });
  external.dispatchEvent(external_event);
  expect(external_event.defaultPrevented).toBe(false);
});
