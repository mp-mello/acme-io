import { readSiteContent } from "../../../build/content-parser";
import { readSiteSettings } from "../../../shared/site-settings";
import { prerenderRoutes } from "../../../shared/site";

export default defineEventHandler(async (event) => {
  const { public: public_config, content_root } = useRuntimeConfig(event);
  const mello = public_config.mello as { site_token: string; api_origin: string };

  const { config } = readSiteSettings();
  const content = await readSiteContent(content_root, config.content_sections);
  const routes = [
    ...prerenderRoutes(config.content_sections),
    ...content.pages.map((page) => page.path),
    ...content.articles.map((article) => `/articles/${article.slug}`),
  ].filter((route) => !route.startsWith("/.") && !/\.(xml|txt|json|webmanifest)$/.test(route));

  return {
    name: config.name,
    description: config.description,
    routes,
    chat:
      mello.site_token && mello.api_origin
        ? {
            endpoint: `${mello.api_origin}/v1/sites/${mello.site_token}/chat`,
            method: "POST",
          }
        : null,
  };
});
