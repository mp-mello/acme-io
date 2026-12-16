import { mountSuspended } from "@nuxt/test-utils/runtime";
import { expect, test } from "vitest";
import ChatComposer from "~/components/chat/chat-composer.vue";
import SiteFooter from "~/components/ui/site-footer.vue";
import MenuZone from "~/components/zones/menu-zone.vue";
import { expectNoA11yViolations } from "../test/axe";

test("the menu pill and open drawer have no axe violations", async () => {
  const wrapper = await mountSuspended(MenuZone);

  await expectNoA11yViolations(wrapper.element);

  await wrapper.find('button[aria-label="Open menu"]').trigger("click");
  await new Promise((resolve) => setTimeout(resolve, 50));

  await expectNoA11yViolations(wrapper.element);
  expect(wrapper.find('[data-slot="drawer-content"]').exists()).toBe(true);
});

test("the composer and footer have no axe violations", async () => {
  const composer = await mountSuspended(ChatComposer);
  await expectNoA11yViolations(composer.element);

  const footer = await mountSuspended(SiteFooter);
  await expectNoA11yViolations(footer.element);
});
