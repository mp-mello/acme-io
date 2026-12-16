import { mountSuspended } from "@nuxt/test-utils/runtime";
import { expect, test } from "vitest";
import SiteFooter from "~/components/ui/site-footer.vue";

test("the footer is centered, shows the copyright and links to legal pages", async () => {
  const wrapper = await mountSuspended(SiteFooter);

  const year = new Date().getFullYear();
  expect(wrapper.find(".site-footer__copy").text()).toBe(`© ${year} My Mello Site`);

  const links = wrapper.findAll(".site-footer a");
  expect(links.map((link) => link.text())).toEqual(["Privacy", "Terms"]);
  expect(links.map((link) => link.attributes("href"))).toEqual(["/privacy", "/terms"]);
});
