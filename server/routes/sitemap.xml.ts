import { readSiteContent } from "../../build/content-parser";
import { readSiteSettings } from "../../shared/site-settings";
import { prerenderRoutes } from "../../shared/site";

export default defineEventHandler(async (event) => {
  const { public: public_config, content_root } = useRuntimeConfig(event);
  const { config } = readSiteSettings();
  const site_url = (
    (public_config.mello as { site_url?: string }).site_url ?? ""
  ).replace(/\/+$/, "");
  const origin = site_url || getRequestURL(event).origin;
  const content = await readSiteContent(content_root, config.content_sections);
  const routes = [
    ...prerenderRoutes(config.content_sections),
    ...content.pages.map((page) => page.path),
    ...content.articles.map((article) => `/articles/${article.slug}`),
  ].filter((route) => !route.startsWith("/.") && !/\.(xml|txt|json|webmanifest)$/.test(route));

  const urls = routes
    .map((route) => `  <url><loc>${origin}${route}</loc></url>`)
    .join("\n");

  setHeader(event, "Content-Type", "application/xml; charset=utf-8");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
});
