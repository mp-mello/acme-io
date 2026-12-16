import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { SECTION_CATALOG_BY_ID } from "../shared/section-catalog";
import { PAGE_ROUTES, pageRouteForSection, type SiteArticle, type SitePage } from "../shared/site";
import { parseAnswerCard, parseFaqEntries, parseSection } from "./content-parser";

export interface ContentValidationInput {
  root_dir: string;
  section_ids: string[];
  suggested_chips: string[];
  menu_pages: "all" | string[];
  pages?: SitePage[];
  articles?: SiteArticle[];
}

export interface ContentValidationResult {
  errors: string[];
  warnings: string[];
}

function markdownFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  const files: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...markdownFiles(path));
    else if (entry.name.endsWith(".md")) files.push(path);
  }
  return files;
}

function stripCodeFences(source: string): string {
  const lines = source.split(/\r?\n/);
  let in_fence = false;
  return lines
    .map((line) => {
      if (/^\s*```/.test(line)) {
        in_fence = !in_fence;
        return "";
      }
      return in_fence ? "" : line;
    })
    .join("\n");
}

function normalize(text: string): string {
  return text.toLowerCase().trim().replace(/[?.!]+$/, "");
}

export function validateSiteContent(input: ContentValidationInput): ContentValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const root = input.root_dir;

  const seen = new Set<string>();
  for (const section_id of input.section_ids) {
    if (seen.has(section_id)) errors.push(`content_sections: "${section_id}" is listed twice`);
    seen.add(section_id);

    const entry = SECTION_CATALOG_BY_ID[section_id];
    if (!entry) {
      errors.push(`content_sections: "${section_id}" has no entry in shared/section-catalog.ts`);
      continue;
    }
    if (entry.source && !existsSync(join(root, entry.source))) {
      errors.push(`content_sections: "${section_id}" expects ${entry.source}, which is missing`);
    }
    if (pageRouteForSection(section_id).startsWith("/section/")) {
      warnings.push(
        `content_sections: "${section_id}" has no page mapping, so it renders at /section/${section_id}`
      );
    }
  }

  const page_slugs = new Set((input.pages ?? []).map((page) => page.slug));
  for (const page of input.pages ?? []) {
    const where = `content/pages/${page.slug}.md`;
    if ((PAGE_ROUTES as readonly string[]).includes(page.path)) {
      errors.push(`${where}: "${page.path}" collides with a built-in page`);
    }
    const segments = page.slug.split("/");
    if (segments.length > 5) errors.push(`${where}: path is deeper than 5 segments`);
    for (const segment of segments) {
      if (!/^[a-z0-9-]+$/.test(segment)) {
        errors.push(`${where}: segment "${segment}" must match [a-z0-9-]`);
      }
    }
    if (["index", "api", "chat", "404", "_nuxt"].includes(segments[0] ?? "")) {
      errors.push(`${where}: "${segments[0]}" is a reserved first segment`);
    }
    if (!page.title) errors.push(`${where}: missing a title`);
  }

  for (const article of input.articles ?? []) {
    const where = `content/articles/${article.slug}.md`;
    if (!article.title) errors.push(`${where}: missing a title`);
    if (article.date && !/^\d{4}-\d{2}-\d{2}$/.test(article.date)) {
      errors.push(`${where}: date "${article.date}" should be YYYY-MM-DD`);
    }
    if (article.cover_image.startsWith("/") && /\.[a-z0-9]+$/i.test(article.cover_image)) {
      if (!existsSync(join(root, "public", article.cover_image))) {
        errors.push(`${where}: cover image ${article.cover_image} is missing from public/`);
      }
    }
  }

  const faq_path = join(root, "content", "faq.md");
  const faq_questions: string[] = [];
  if (existsSync(faq_path)) {
    const entries = parseFaqEntries(readFileSync(faq_path, "utf8"));
    if (entries.length === 0) errors.push("content/faq.md: no valid ## Question entries");
    const faq_seen = new Set<string>();
    for (const entry of entries) {
      const key = normalize(entry.question);
      if (faq_seen.has(key)) errors.push(`content/faq.md: duplicate question "${entry.question}"`);
      faq_seen.add(key);
      faq_questions.push(key);
    }
  } else {
    errors.push("content/faq.md is missing");
  }

  const aliases = new Map<string, string>();
  const answer_ids = new Set<string>();
  for (const file of markdownFiles(join(root, "content", "answers"))) {
    const card = parseAnswerCard(file.split(/[\\/]/).pop() ?? file, readFileSync(file, "utf8"));
    const where = relative(root, file);
    if (answer_ids.has(card.id)) errors.push(`${where}: duplicate answer card id "${card.id}"`);
    answer_ids.add(card.id);
    for (const alias of card.question_aliases) {
      const key = normalize(alias);
      if (!key) {
        errors.push(`${where}: empty question alias`);
        continue;
      }
      const owner = aliases.get(key);
      if (owner && owner !== card.id) errors.push(`${where}: alias "${alias}" is used by another card`);
      aliases.set(key, card.id);
    }
  }

  const known = new Set([...faq_questions, ...aliases.keys()]);

  for (const section_id of input.section_ids) {
    const source = SECTION_CATALOG_BY_ID[section_id]?.source;
    if (!source || !existsSync(join(root, source))) continue;
    const section = parseSection(section_id, readFileSync(join(root, source), "utf8"));
    known.add(normalize(section.title));
    known.add(normalize(section_id));
  }

  for (const page of input.pages ?? []) {
    known.add(normalize(page.title));
    known.add(normalize(page.slug));
  }

  for (const article of input.articles ?? []) {
    known.add(normalize(article.title));
    known.add(normalize(article.slug));
    for (const tag of article.tags) known.add(normalize(tag));
  }
  // Comparisons are platform-only today; add their aliases here when the
  // template gains a comparison content type.

  for (const chip of input.suggested_chips) {
    if (chip.length > 100) {
      errors.push(`suggested_chips: "${chip}" is over the 100 character command limit`);
    }
    if (!known.has(normalize(chip))) {
      warnings.push(
        `suggested_chips: "${chip}" matches no content record alias (FAQ, answer card, section, article or page), so it may not resolve as a command`
      );
    }
  }

  if (input.menu_pages !== "all") {
    for (const route of input.menu_pages) {
      if (
        !(PAGE_ROUTES as readonly string[]).includes(route) &&
        !page_slugs.has(route.replace(/^\//, ""))
      ) {
        errors.push(`menu.pages: "${route}" is not a known page route`);
      }
    }
  }

  const public_dir = join(root, "public");
  for (const file of markdownFiles(join(root, "content"))) {
    const source = stripCodeFences(readFileSync(file, "utf8"));
    const where = relative(root, file);
    for (const match of source.matchAll(/\]\((\/[^)\s]+)\)/g)) {
      const href = (match[1] ?? "").split(/[?#]/)[0] ?? "";
      if (href === "/" || (PAGE_ROUTES as readonly string[]).includes(href)) continue;
      if (href.startsWith("/section/") && SECTION_CATALOG_BY_ID[href.slice("/section/".length)]) {
        continue;
      }
      if (/\.[a-z0-9]+$/i.test(href)) {
        if (!existsSync(join(public_dir, href))) errors.push(`${where}: "${href}" points at a missing file`);
        continue;
      }
      errors.push(`${where}: "${href}" is not a known route`);
    }
  }

  return { errors, warnings };
}
