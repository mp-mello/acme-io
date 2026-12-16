import { readSiteContent } from "../../build/content-parser";
import { readSiteSettings } from "../../shared/site-settings";
import { pageRouteForSection } from "../../shared/site";

export default defineEventHandler(async (event) => {
  const { content_root } = useRuntimeConfig(event);
  const { config } = readSiteSettings();
  const content = await readSiteContent(content_root, config.content_sections);

  const lines: string[] = [
    `# ${config.name}`,
    "",
    `> ${config.description}`,
    "",
    "## Pages",
    "",
  ];

  for (const section_id of content.section_order) {
    const section = content.sections[section_id];
    if (!section) continue;
    if (section.source === "generated" && !section.summary) continue;
    const route = pageRouteForSection(section_id);
    lines.push(`- [${section.title}](${route})${section.summary ? `: ${section.summary}` : ""}`);
  }

  for (const page of content.pages) {
    lines.push(`- [${page.title}](${page.path})${page.summary ? `: ${page.summary}` : ""}`);
  }

  if (content.articles.length) {
    lines.push("", "## Articles", "");
    for (const article of content.articles) {
      lines.push(
        `- [${article.title}](/articles/${article.slug})${article.summary ? `: ${article.summary}` : ""}`
      );
    }
  }

  if (content.faq.length) {
    lines.push("", "## Questions", "");
    for (const entry of content.faq) {
      lines.push(`- ${entry.question}`);
    }
  }

  setHeader(event, "Content-Type", "text/plain; charset=utf-8");

  return `${lines.join("\n")}\n`;
});
