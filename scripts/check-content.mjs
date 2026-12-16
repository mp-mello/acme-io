import { createJiti } from "jiti";

const jiti = createJiti(import.meta.url);
const { readSiteSettings } = await jiti.import("../shared/site-settings.ts");
const { validateSiteSettings } = await jiti.import("../build/validate-settings.ts");
const { validateSiteContent } = await jiti.import("../build/validate-content.ts");
const { readSiteContent } = await jiti.import("../build/content-parser.ts");

const { config, zones, settings } = readSiteSettings();

const settings_result = validateSiteSettings(settings);
for (const error of settings_result.errors) console.error(`error ${error}`);
if (settings_result.errors.length) {
  console.error(`\n${settings_result.errors.length} site.settings.json error(s).`);
  process.exit(1);
}

const content = await readSiteContent(process.cwd(), config.content_sections);

const result = validateSiteContent({
  root_dir: process.cwd(),
  section_ids: config.content_sections,
  suggested_chips: config.suggested_chips,
  menu_pages: zones.menu.pages,
  pages: content.pages,
  articles: content.articles,
});

for (const warning of result.warnings) console.warn(`warn  ${warning}`);
for (const error of result.errors) console.error(`error ${error}`);

if (result.errors.length) {
  console.error(`\n${result.errors.length} content error(s).`);
  process.exit(1);
}

console.log(`Content OK (${result.warnings.length} warning(s)).`);
