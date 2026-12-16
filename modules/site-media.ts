import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { addTemplate, defineNuxtModule } from "@nuxt/kit";

// Lowest index wins when several hero.* files exist.
const HERO_EXTENSIONS = ["webp", "avif", "jpg", "jpeg", "png", "svg", "mp4", "webm"];

export default defineNuxtModule({
  meta: {
    name: "site-media",
  },
  setup(_options, nuxt) {
    const images_dir = join(nuxt.options.rootDir, "public", "images");
    const files = existsSync(images_dir) ? readdirSync(images_dir) : [];

    const candidates = files
      .map((name) => {
        const match = /^hero\.([a-z0-9]+)$/i.exec(name);
        if (!match) return null;
        const ext = (match[1] ?? "").toLowerCase();
        const rank = HERO_EXTENSIONS.indexOf(ext);
        return rank === -1 ? null : { name, rank };
      })
      .filter((candidate): candidate is { name: string; rank: number } => candidate !== null)
      .sort((a, b) => a.rank - b.rank);

    const hero_url = candidates[0] ? `/images/${candidates[0].name}` : "";

    const template = addTemplate({
      filename: "site-media.mjs",
      write: true,
      getContents: () => `export default ${JSON.stringify({ hero_url })};\n`,
    });

    nuxt.options.alias["#site-media"] = template.dst;
  },
});
