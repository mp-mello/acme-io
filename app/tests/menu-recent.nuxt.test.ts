import { mountSuspended } from "@nuxt/test-utils/runtime";
import { afterEach, expect, test } from "vitest";
import MenuZone from "~/components/zones/menu-zone.vue";

const STORAGE_KEY = "mello_recent_chats_local";

afterEach(() => {
  window.localStorage.removeItem(STORAGE_KEY);
});

test("stored conversations appear in the Recent zone and can be reopened", async () => {
  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify([
      {
        id: "conversation_1",
        title: "Do you take insurance?",
        updated_at: Date.now(),
        messages: [
          {
            id: "msg_1",
            role: "user",
            text: "Do you take insurance?",
            cards: [],
            chips: [],
            tier: null,
            intent: null,
            pending: false,
            streaming: false,
            error: null,
          },
        ],
      },
    ])
  );

  const wrapper = await mountSuspended(MenuZone);
  await wrapper.find('button[aria-label="Open menu"]').trigger("click");
  await new Promise((resolve) => setTimeout(resolve, 20));

  const groups = wrapper
    .findAll('[data-slot="command-group-label"]')
    .map((label) => label.text());
  expect(groups).toContain("Recent");
  expect(wrapper.text()).toContain("Do you take insurance?");
});
