<script setup lang="ts">
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@ui-sdk/vue/dialog";

interface MediaItem {
  src: string;
  kind: "youtube" | "image" | "video";
  id?: string;
  thumbnail: string;
  vertical: boolean;
  title: string;
}

const props = defineProps<{ media_refs: string[] }>();

function youtubeId(ref: string): { id: string; vertical: boolean } | null {
  let url: URL;
  try {
    url = new URL(ref, "https://placeholder.local");
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^www\./, "");
  const vertical = url.pathname.includes("/shorts/");

  if (host === "img.youtube.com") {
    const id = url.pathname.split("/").filter(Boolean)[1];
    return id ? { id, vertical } : null;
  }
  if (host === "youtu.be") {
    const id = url.pathname.split("/").filter(Boolean)[0];
    return id ? { id, vertical } : null;
  }
  if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
    const embed = url.pathname.match(/\/(?:embed|shorts|v)\/([\w-]+)/);
    const id = embed?.[1] ?? url.searchParams.get("v");
    return id ? { id, vertical } : null;
  }
  return null;
}

const items = computed<MediaItem[]>(() =>
  props.media_refs.map((ref) => {
    const youtube = youtubeId(ref);
    if (youtube) {
      const thumbnail = ref.includes("img.youtube.com")
        ? ref
        : `https://img.youtube.com/vi/${youtube.id}/hqdefault.jpg`;
      return {
        src: ref,
        kind: "youtube",
        id: youtube.id,
        thumbnail,
        vertical: youtube.vertical,
        title: youtube.vertical ? "Short video" : "Video",
      };
    }

    const is_video = /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(ref);
    return {
      src: ref,
      kind: is_video ? "video" : "image",
      thumbnail: ref,
      vertical: /vertical|9x16|shorts/i.test(ref),
      title: is_video ? "Video" : "Image",
    };
  })
);
</script>

<template>
  <div class="chat-cards">
    <template v-for="media in items" :key="media.src">
      <Dialog v-if="media.kind === 'youtube'">
        <DialogTrigger
          class="media-card__thumb"
          :data-vertical="String(media.vertical)"
          :aria-label="`Play ${media.title.toLowerCase()}`"
        >
          <img :src="media.thumbnail" :alt="media.title" loading="lazy" />
        </DialogTrigger>
        <DialogBackdrop />
        <DialogContent>
          <DialogTitle>{{ media.title }}</DialogTitle>
          <iframe
            class="media-card__frame"
            :data-vertical="String(media.vertical)"
            :src="`https://www.youtube-nocookie.com/embed/${media.id}?autoplay=1&rel=0`"
            title="Video player"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen
          />
          <DialogClose>Close</DialogClose>
        </DialogContent>
      </Dialog>

      <video
        v-else-if="media.kind === 'video'"
        class="media-card__frame"
        :data-vertical="String(media.vertical)"
        :src="media.src"
        controls
        preload="metadata"
      />

      <img v-else :src="media.src" :alt="media.title" loading="lazy" />
    </template>
  </div>
</template>
