import { mountSuspended } from "@nuxt/test-utils/runtime";
import { expect, test } from "vitest";
import MenuZone from "~/components/zones/menu-zone.vue";
import { site_zones } from "~~/site.zones";

const flush = () => new Promise((resolve) => setTimeout(resolve, 50));

test("the pill renders logo, CTA and menu, and hides the empty nav zone", async () => {
  const wrapper = await mountSuspended(MenuZone);

  expect(wrapper.find(".menu-zone__logo").exists()).toBe(true);
  expect(wrapper.find(".menu-zone__logo-mark").exists()).toBe(true);
  expect(wrapper.find(".menu-zone__wordmark").text()).toBe("My Mello Site");
  expect(wrapper.find(".menu-zone__cta").text()).toBe("Start a chat");
  expect(wrapper.find('button[aria-label="Open menu"]').exists()).toBe(true);
  // nav defaults to [] in site.zones.ts, so the zone is not rendered.
  expect(wrapper.find(".menu-zone__nav").exists()).toBe(false);
});

test("an external menu CTA override renders as a link", async () => {
  const original = site_zones.menu.cta;
  site_zones.menu.cta = { label: "Try Mello", to: "https://assistant.mello.life" };
  try {
    const wrapper = await mountSuspended(MenuZone);
    const cta = wrapper.find(".menu-zone__cta");
    expect(cta.text()).toBe("Try Mello");
    expect(cta.element.tagName).toBe("A");
    expect(cta.attributes("href")).toBe("https://assistant.mello.life");
  } finally {
    site_zones.menu.cta = original;
  }
});

test("the menu opens on a main page with browse categories", async () => {
  const wrapper = await mountSuspended(MenuZone);

  await wrapper.find('button[aria-label="Open menu"]').trigger("click");

  const content = wrapper.find('[data-slot="drawer-content"]');
  expect(content.exists()).toBe(true);
  expect(content.attributes("data-side")).toBe("top");

  const groups = wrapper
    .findAll('[data-slot="command-group-label"]')
    .map((label) => label.text());
  expect(groups).toContain("Chat");
  expect(groups).toContain("Browse");
  // No stored conversations in a fresh browser.
  expect(groups).not.toContain("Recent");

  const items = wrapper
    .findAll('[data-slot="command-item"]')
    .map((item) => item.text())
    .join("\n");
  expect(items).toContain("New chat");
  for (const label of ["Suggestions", "Articles", "Answers", "Pages", "Preferences"]) {
    expect(items).toContain(label);
  }
  expect(items).not.toContain("Sections");
  expect(items).not.toContain("Start a chat");
});

test("a category opens its page and the back command returns", async () => {
  const wrapper = await mountSuspended(MenuZone);
  await wrapper.find('button[aria-label="Open menu"]').trigger("click");

  const suggestions = wrapper
    .findAll('[data-slot="command-item"]')
    .find((item) => item.text().includes("Suggestions"));
  await suggestions!.trigger("click");
  await flush();

  expect(wrapper.find('[data-slot="command-group-label"]').text()).toBe("Suggestions");
  expect(wrapper.find('[data-slot="command-item"]').text()).toContain("Back");

  await wrapper.find('[data-slot="command-item"]').trigger("click");
  await flush();

  expect(wrapper.find('[data-slot="command-group-label"]').text()).toBe("Chat");
});

test("reopening the menu returns to the main page", async () => {
  const wrapper = await mountSuspended(MenuZone);
  const trigger = wrapper.find('button[aria-label="Open menu"]');

  await trigger.trigger("click");
  const suggestions = wrapper
    .findAll('[data-slot="command-item"]')
    .find((item) => item.text().includes("Suggestions"));
  await suggestions!.trigger("click");
  await flush();
  expect(wrapper.find('[data-slot="command-group-label"]').text()).toBe("Suggestions");

  await trigger.trigger("click");
  await flush();
  await trigger.trigger("click");
  await flush();

  expect(wrapper.find('[data-slot="command-group-label"]').text()).toBe("Chat");
});

test("Answers holds Q&A records while Pages is one flat visitor list", async () => {
  const wrapper = await mountSuspended(MenuZone);
  await wrapper.find('button[aria-label="Open menu"]').trigger("click");

  const open = async (label: string) => {
    const item = wrapper
      .findAll('[data-slot="command-item"]')
      .find((entry) => entry.text().includes(label));
    await item!.trigger("click");
    await flush();
  };
  const drawerText = () => wrapper.find('[data-slot="drawer-content"]').text();

  await open("Answers");
  expect(drawerText()).not.toContain("Content & answers");

  await wrapper.find('[data-slot="command-item"]').trigger("click");
  await flush();
  await open("Pages");
  expect(drawerText()).toContain("Guides");
  expect(drawerText()).toContain("/guides/how-to");
  const page_groups = wrapper
    .findAll('[data-slot="command-group-label"]')
    .map((label) => label.text());
  expect(page_groups).toEqual(["Pages"]);
});

test("Preferences always includes Install app with a fallback hint", async () => {
  const wrapper = await mountSuspended(MenuZone);
  await wrapper.find('button[aria-label="Open menu"]').trigger("click");

  const open = async (label: string) => {
    const item = wrapper
      .findAll('[data-slot="command-item"]')
      .find((entry) => entry.text().includes(label));
    await item!.trigger("click");
    await flush();
  };

  await open("Preferences");
  const install = wrapper
    .findAll('[data-slot="command-item"]')
    .find((entry) => entry.text().includes("Install app"));
  expect(install).toBeTruthy();
  await install!.trigger("click");
  await flush();

  expect(wrapper.find('[data-slot="drawer-content"]').text()).toContain("Add to Home Screen");
});

test("the command search filters items inside a category", async () => {
  const wrapper = await mountSuspended(MenuZone);
  await wrapper.find('button[aria-label="Open menu"]').trigger("click");

  const answers = wrapper
    .findAll('[data-slot="command-item"]')
    .find((item) => item.text().includes("Answers"));
  await answers!.trigger("click");
  await flush();

  const input = wrapper.find('input[aria-label="Search menu"]');
  await input.setValue("voice");

  const visible = wrapper
    .findAll('[data-slot="command-item"]')
    .filter((item) => item.attributes("hidden") === undefined)
    .map((item) => item.text())
    .join("\n");
  expect(visible).toContain("Does the site support voice calls?");
  expect(visible).not.toContain("Publishing");
});
