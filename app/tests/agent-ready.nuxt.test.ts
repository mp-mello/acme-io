// The bridge itself is verified in the real app (window.mello_agent in dev,
// documented in AGENTS.md): the vitest nuxt environment runs the app and this
// test file in separate module graphs, so a bridge created here can never see
// the components. What a unit test can prove is the wiring the bridge reads:
// named controls and data-agent-confirm marks.
import { mountSuspended } from "@nuxt/test-utils/runtime";
import { expect, test } from "vitest";
import MenuZone from "~/components/zones/menu-zone.vue";
import ChatZone from "~/components/zones/chat-zone.vue";
import ChatForm from "~/components/chat/chat-form.vue";
import { defineComponent, h } from "vue";

const Interface = defineComponent({
  setup() {
    return () => h("div", [h(MenuZone), h(ChatZone), h(ChatForm, { kind: "contact" })]);
  },
});

test("every agent-operable control is named, and sends are marked for a person", async () => {
  const wrapper = await mountSuspended(Interface);

  expect(wrapper.find('button[aria-label="Open menu"]').exists()).toBe(true);
  expect(
    wrapper
      .find('[data-slot="token-input-editor"]')
      .attributes("aria-label")
  ).toBe("Ask a question");

  const labels = wrapper.findAll(".form-field label").map((element) => element.text());
  expect(labels.join(" ")).toContain("Your name");
  expect(labels.join(" ")).toContain("Email");
  expect(labels.join(" ")).toContain("Message");

  const send_message = wrapper.find('form button[data-agent-confirm]');
  expect(send_message.text()).toContain("Send message");
  expect(send_message.attributes("data-agent-confirm")).toBe(
    "Sends a contact message to the site owner"
  );

  const composer_send = wrapper.find('.chat-composer__send[data-agent-confirm]');
  expect(composer_send.exists()).toBe(true);
  expect(composer_send.attributes("data-agent-confirm")).toBe(
    "Sends a chat message that the site stores"
  );
});
