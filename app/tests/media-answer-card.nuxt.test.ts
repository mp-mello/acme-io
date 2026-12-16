import { mountSuspended } from "@nuxt/test-utils/runtime";
import { expect, test } from "vitest";
import MediaAnswerCard from "~/components/chat/media-answer-card.vue";

const THUMBNAIL = "https://img.youtube.com/vi/aqz-KE-bpKQ/maxresdefault.jpg";
const SHORTS = "https://www.youtube.com/shorts/aqz-KE-bpKQ";

test("the thumbnail opens a youtube-nocookie modal and Close dismisses it", async () => {
  const wrapper = await mountSuspended(MediaAnswerCard, {
    props: { media_refs: [THUMBNAIL] },
  });

  const thumb = wrapper.find(".media-card__thumb");
  expect(thumb.exists()).toBe(true);
  expect(thumb.attributes("aria-label")).toBe("Play video");

  await thumb.trigger("click");

  const iframe = wrapper.find('[data-slot="dialog-content"] iframe');
  expect(iframe.exists()).toBe(true);
  expect(iframe.attributes("src")).toContain("https://www.youtube-nocookie.com/embed/aqz-KE-bpKQ");

  await wrapper.find('[data-slot="dialog-close"]').trigger("click");
  await new Promise((resolve) => setTimeout(resolve, 50));

  expect(wrapper.find('[data-slot="dialog-content"] iframe').exists()).toBe(false);
});

test("a Shorts reference renders the 9:16 variant", async () => {
  const wrapper = await mountSuspended(MediaAnswerCard, {
    props: { media_refs: [SHORTS] },
  });

  await wrapper.find(".media-card__thumb").trigger("click");

  const iframe = wrapper.find('[data-slot="dialog-content"] iframe');
  expect(iframe.attributes("data-vertical")).toBe("true");
  expect(iframe.attributes("src")).toContain("youtube-nocookie.com/embed/aqz-KE-bpKQ");
});
