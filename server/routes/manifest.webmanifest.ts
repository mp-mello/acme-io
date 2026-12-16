import { readSiteSettings } from "../../shared/site-settings";

function shortName(name: string): string {
  if (name.length <= 12) return name;
  const cut = name.slice(0, 12).replace(/\s+\S*$/, "").trim();
  return cut || name.slice(0, 12);
}

export default defineEventHandler((event) => {
  const { config } = readSiteSettings();
  setHeader(event, "Content-Type", "application/manifest+json; charset=utf-8");
  setHeader(event, "Cache-Control", "public, max-age=3600");

  return {
    name: config.name,
    short_name: shortName(config.name),
    description: config.description,
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0a0a0b",
    theme_color: config.theme.primary_color,
    icons: [
      { src: "/pwa-64x64.png", sizes: "64x64", type: "image/png" },
      { src: "/pwa-192x192.png", sizes: "192x192", type: "image/png" },
      { src: "/pwa-512x512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/maskable-icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
});
