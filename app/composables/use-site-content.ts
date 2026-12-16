import site_content from "#site-content";
import { pageRouteForSection, type SectionData, type SiteContent } from "~~/shared/site";

export function useSiteContent() {
  const content = site_content as SiteContent;

  function section(section_id: string): SectionData | null {
    return content.sections[section_id] ?? null;
  }

  function sectionsForPage(route: string): SectionData[] {
    return content.section_order
      .filter((section_id) => pageRouteForSection(section_id) === route)
      .map((section_id) => content.sections[section_id])
      .filter((entry): entry is SectionData => Boolean(entry));
  }

  return { content, section, sectionsForPage };
}
