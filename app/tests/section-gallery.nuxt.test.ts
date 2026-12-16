import { mountSuspended } from "@nuxt/test-utils/runtime";
import { expect, test } from "vitest";
import SectionGallery from "~/components/sections/section-gallery.vue";
import type { SectionData } from "~~/shared/site";

const section: SectionData = {
  id: "gallery",
  title: "Gallery",
  summary: "",
  html: "",
  source: "markdown",
  items: [
    { title: "One", image: "/images/glass.svg" },
    { title: "Two", image: "/images/chat.svg" },
  ],
};

test("clicking a gallery image opens the lightbox and arrow keys move between images", async () => {
  const wrapper = await mountSuspended(SectionGallery, { props: { section } });

  await wrapper.findAll(".gallery-thumb")[0]!.trigger("click");
  await new Promise((resolve) => setTimeout(resolve, 50));

  let dialog = wrapper.find('[data-slot="dialog-content"]');
  expect(dialog.exists()).toBe(true);
  expect(dialog.find("img").attributes("src")).toBe("/images/glass.svg");
  expect(dialog.find('[data-slot="dialog-title"]').text()).toBe("One");

  await dialog.trigger("keydown", { key: "ArrowRight" });
  await new Promise((resolve) => setTimeout(resolve, 50));

  dialog = wrapper.find('[data-slot="dialog-content"]');
  expect(dialog.find("img").attributes("src")).toBe("/images/chat.svg");
  expect(dialog.find('[data-slot="dialog-title"]').text()).toBe("Two");
});
