import { defineNuxtModule, addTemplate } from "@nuxt/kit";
import { readSiteContent } from "../build/content-parser";
import { validateSiteContent } from "../build/validate-content";
import { validateSiteSettings } from "../build/validate-settings";
import { readSiteSettings } from "../shared/site-settings";
import { pageRouteForSection, prerenderRoutes } from "../shared/site";

export default defineNuxtModule({
  meta: {
    name: "site-content",
    configKey: "siteContent",
  },
  async setup(_options, nuxt) {
    const { config, zones, settings } = readSiteSettings();

    const settings_validation = validateSiteSettings(settings);
    if (settings_validation.errors.length) {
      throw new Error(
        `site.settings.json is invalid:\n` +
          settings_validation.errors.map((error) => `  - ${error}`).join("\n")
      );
    }

    const content = await readSiteContent(nuxt.options.rootDir, config.content_sections);

    const validation = validateSiteContent({
      root_dir: nuxt.options.rootDir,
      section_ids: config.content_sections,
      suggested_chips: config.suggested_chips,
      menu_pages: zones.menu.pages,
      pages: content.pages,
      articles: content.articles,
    });
    for (const warning of validation.warnings) console.warn(`[site-content] ${warning}`);
    if (validation.errors.length) {
      for (const error of validation.errors) console.error(`[site-content] ${error}`);
      throw new Error(
        `Site content validation failed with ${validation.errors.length} error(s):\n` +
          validation.errors.map((error) => `  - ${error}`).join("\n")
      );
    }

    const template = addTemplate({
      filename: "site-content.mjs",
      write: true,
      getContents: () => `export default ${JSON.stringify(content)};\n`,
    });

    nuxt.options.alias["#site-content"] = template.dst;

    const routes = [
      ...prerenderRoutes(config.content_sections),
      ...content.pages.map((page) => page.path),
      ...content.articles.map((article) => `/articles/${article.slug}`),
    ];
    nuxt.options.nitro.prerender = nuxt.options.nitro.prerender ?? {};
    nuxt.options.nitro.prerender.routes = [
      ...new Set([...(nuxt.options.nitro.prerender.routes ?? []), ...routes]),
    ];

    nuxt.options.routeRules = nuxt.options.routeRules ?? {};
    for (const section_id of content.section_order) {
      const route = pageRouteForSection(section_id);
      if (route === "/") continue;
      nuxt.options.routeRules[route] = { prerender: true };
    }
    for (const page of content.pages) {
      nuxt.options.routeRules[page.path] = { prerender: true };
    }
    for (const article of content.articles) {
      nuxt.options.routeRules[`/articles/${article.slug}`] = { prerender: true };
    }
  },
});
