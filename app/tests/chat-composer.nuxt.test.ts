import { mountSuspended } from "@nuxt/test-utils/runtime";
import { expect, test } from "vitest";
import { h } from "vue";
import ChatComposer from "~/components/chat/chat-composer.vue";
import ChatZone from "~/components/zones/chat-zone.vue";

test("suggestion chips render one at a time in the composer bottom toolbar", async () => {
  const zone = await mountSuspended(ChatZone);
  expect(zone.find(".chat-zone__chips").exists()).toBe(false);

  const composer = await mountSuspended(ChatComposer);
  expect(
    composer.find('[data-slot="token-input-editor"][aria-label="Ask a question"]').exists()
  ).toBe(true);
  expect(composer.find(".chat-composer__hint").exists()).toBe(false);
  expect(composer.findAll(".chat-composer__chip")).toHaveLength(1);
  expect(composer.find(".chat-composer__toolbar-leading .chat-composer__chip").exists()).toBe(
    true
  );
  expect(composer.find(".chat-composer__chip .chat-composer__chip-icon").exists()).toBe(true);
  expect(composer.find(".chat-composer__chip").text()).toContain("How does it work?");
});

test("the composer bottom toolbar exposes leading and trailing slots", async () => {
  const wrapper = await mountSuspended(ChatComposer, {
    slots: {
      leading: () => h("button", { class: "test-leading" }, "Lead"),
      trailing: () => h("button", { class: "test-trailing" }, "Trail"),
    },
  });

  expect(wrapper.find(".chat-composer__toolbar-leading .test-leading").exists()).toBe(true);
  expect(wrapper.find(".chat-composer__toolbar-trailing .test-trailing").exists()).toBe(true);
  expect(wrapper.find(".chat-composer__toolbar .chat-composer__chip").exists()).toBe(false);
});
