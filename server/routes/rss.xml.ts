import { readSiteContent } from "../../build/content-parser";
import { readSiteSettings } from "../../shared/site-settings";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export default defineEventHandler(async (event) => {
  const { public: public_config, content_root } = useRuntimeConfig(event);
  const { config } = readSiteSettings();
  const site_url = (
    (public_config.mello as { site_url?: string }).site_url || getRequestURL(event).origin
  ).replace(/\/+$/, "");
  const content = await readSiteContent(content_root, config.content_sections);

  const items = content.articles
    .map((article) => {
      const url = `${site_url}/articles/${article.slug}`;
      const pub_date = article.date
        ? new Date(`${article.date}T00:00:00Z`).toUTCString()
        : "";
      return [
        "    <item>",
        `      <title>${escapeXml(article.title)}</title>`,
        `      <link>${url}</link>`,
        `      <guid>${url}</guid>`,
        pub_date ? `      <pubDate>${pub_date}</pubDate>` : "",
        `      <description>${escapeXml(article.summary)}</description>`,
        "    </item>",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n");

  setHeader(event, "Content-Type", "application/rss+xml; charset=utf-8");

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0">',
    "  <channel>",
    `    <title>${escapeXml(config.name)}</title>`,
    `    <link>${site_url}/</link>`,
    `    <description>${escapeXml(config.description)}</description>`,
    items,
    "  </channel>",
    "</rss>",
    "",
  ]
    .filter((line) => line !== "")
    .join("\n");
});
