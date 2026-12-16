import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import matter from "gray-matter";
import MarkdownIt from "markdown-it";
import { parseMarkdown } from "@nuxtjs/mdc/runtime";
import {
  sectionTitle,
  type AnswerCardData,
  type FaqEntry,
  type SectionData,
  type SectionItem,
  type SiteCardAction,
  type SiteContent,
  type SiteArticle,
  type SitePage,
} from "../shared/site";

const markdown = new MarkdownIt({ html: false, linkify: true });

const VIDEO_PATTERN = /\.(mp4|webm|mov|m4v)(\?.*)?$/i;

export function isVideoUrl(url: string): boolean {
  return VIDEO_PATTERN.test(url);
}

export function parseFaqEntries(source: string): { question: string; answer_markdown: string }[] {
  const entries: { question: string; answer_markdown: string }[] = [];
  let current: { question: string; lines: string[] } | null = null;

  for (const line of source.split(/\r?\n/)) {
    const heading = /^##\s+(.+)$/.exec(line);
    if (heading) {
      if (current) {
        entries.push({ question: current.question, answer_markdown: current.lines.join("\n").trim() });
      }
      current = { question: heading[1]?.trim() ?? "", lines: [] };
      continue;
    }
    if (!current) continue;
    if (line.startsWith("#")) continue;
    if (line.trimStart().startsWith("<!--")) continue;
    current.lines.push(line);
  }

  if (current) {
    entries.push({ question: current.question, answer_markdown: current.lines.join("\n").trim() });
  }

  return entries.filter((entry) => entry.answer_markdown.length > 0);
}

function parseItems(lines: string[]): SectionItem[] {
  const items: SectionItem[] = [];
  for (const line of lines) {
    const match = /^[-*]\s+(.+)$/.exec(line);
    const value = match?.[1] ?? "";
    if (!value.includes("|")) continue;
    const [title = "", meta = "", body = "", href = "", image = ""] = value
      .split("|")
      .map((part) => part.trim());
    if (!title) continue;
    const item: SectionItem = { title };
    if (meta) item.meta = meta;
    if (body) {
      item.body = body;
      item.body_html = markdown.renderInline(body);
    }
    if (href) item.href = href;
    if (image) item.image = image;
    items.push(item);
  }
  return items;
}

export function parseSection(section_id: string, raw: string): SectionData {
  const { data, content } = matter(raw);
  const body_lines: string[] = [];
  const item_lines: string[] = [];
  let title = typeof data.title === "string" ? data.title.trim() : "";
  let in_fence = false;

  for (const line of content.split(/\r?\n/)) {
    if (/^\s*```/.test(line)) {
      in_fence = !in_fence;
      body_lines.push(line);
      continue;
    }
    if (in_fence) {
      body_lines.push(line);
      continue;
    }
    const heading = /^#\s+(.+)$/.exec(line);
    if (!title && heading) {
      title = heading[1]?.trim() ?? "";
      continue;
    }
    if (/^[-*]\s+.+\|/.test(line)) {
      item_lines.push(line);
      continue;
    }
    body_lines.push(line);
  }

  const body = body_lines.join("\n").trim();
  const first_paragraph = body.split(/\n\s*\n/)[0]?.trim() ?? "";
  const summary =
    typeof data.description === "string"
      ? data.description.trim()
      : first_paragraph
          .replace(/[*_`>#]/g, "")
          .replace(/\s+/g, " ")
          .trim();

  // When the summary is the body's first paragraph, don't repeat it in the section body.
  const body_without_summary =
    !data.description && first_paragraph && body.startsWith(first_paragraph)
      ? body.slice(first_paragraph.length).trim()
      : body;

  return {
    id: section_id,
    title: title || sectionTitle(section_id),
    summary,
    html: body_without_summary ? markdown.render(body_without_summary) : "",
    items: parseItems(item_lines),
    source: "markdown",
  };
}

export function emptySection(section_id: string): SectionData {
  return {
    id: section_id,
    title: sectionTitle(section_id),
    summary: "",
    html: "",
    items: [],
    source: "generated",
  };
}

function splitAnswerBody(content: string) {
  const body: string[] = [];
  const media_refs: string[] = [];
  const actions: SiteCardAction[] = [];
  let mode: "body" | "media" | "actions" = "body";

  for (const line of content.split(/\r?\n/)) {
    const heading = /^##\s+(.+)$/.exec(line);
    if (heading) {
      const name = heading[1]?.trim().toLowerCase() ?? "";
      if (name === "media") mode = "media";
      else if (name === "actions") mode = "actions";
      else mode = "body";
      continue;
    }
    if (mode === "body") {
      body.push(line);
      continue;
    }
    const bullet = /^[-*]\s+(.+)$/.exec(line);
    if (!bullet) continue;
    const value = bullet[1]?.trim() ?? "";
    if (mode === "media") {
      media_refs.push(value);
      continue;
    }
    const link = /^\[([^\]]+)\]\(([^)]+)\)(?:\s*\|\s*(primary|secondary|link))?$/.exec(value);
    if (link) {
      actions.push({
        label: link[1]?.trim() ?? "",
        url: link[2]?.trim() ?? "",
        variant: (link[3] as SiteCardAction["variant"]) ?? undefined,
      });
    }
  }

  return { body: body.join("\n").trim(), media_refs, actions };
}

export function parseAnswerCard(file_name: string, raw: string): AnswerCardData {
  const { data, content } = matter(raw);
  const { body, media_refs, actions } = splitAnswerBody(content);
  const id = typeof data.id === "string" && data.id ? data.id : file_name.replace(/\.md$/i, "");

  return {
    id,
    question_aliases: Array.isArray(data.question_aliases) ? data.question_aliases.map(String) : [],
    follow_up_chips: Array.isArray(data.follow_up_chips) ? data.follow_up_chips.map(String) : [],
    body_markdown: body,
    body_html: body ? markdown.render(body) : "",
    media_refs,
    actions,
  };
}

function readMarkdownFiles(dir: string): { name: string; raw: string }[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((name: string) => name.toLowerCase().endsWith(".md"))
    .sort()
    .map((name: string) => ({ name, raw: readFileSync(join(dir, name), "utf8") }));
}

/** Recursive markdown walk for nested page folders. Returns slugs like "guides/how-to". */
function readMarkdownTree(dir: string, base = dir): { slug: string; raw: string }[] {
  if (!existsSync(dir)) return [];
  const files: { slug: string; raw: string }[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...readMarkdownTree(full, base));
    } else if (entry.name.toLowerCase().endsWith(".md")) {
      const slug = relative(base, full).replace(/\\/g, "/").replace(/\.md$/i, "");
      files.push({ slug, raw: readFileSync(full, "utf8") });
    }
  }
  return files.sort((a, b) => a.slug.localeCompare(b.slug));
}

export function parseArticle(slug: string, raw: string): SiteArticle {
  const { data, content } = matter(raw);
  let title = typeof data.title === "string" ? data.title.trim() : "";
  const lines: string[] = [];

  for (const line of content.split(/\r?\n/)) {
    const heading = /^#\s+(.+)$/.exec(line);
    if (!title && heading) {
      title = heading[1]?.trim() ?? "";
      continue;
    }
    lines.push(line);
  }

  const body = lines.join("\n").trim();
  const first_paragraph = body.split(/\n\s*\n/)[0]?.trim() ?? "";
  const summary =
    typeof data.description === "string"
      ? data.description.trim()
      : first_paragraph
          .replace(/[*_`>#]/g, "")
          .replace(/\s+/g, " ")
          .trim();
  const words = body
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#*_`>\-]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  const date =
    data.date instanceof Date
      ? data.date.toISOString().slice(0, 10)
      : typeof data.date === "string"
        ? data.date.trim()
        : "";

  return {
    slug,
    title: title || sectionTitle(slug),
    summary,
    date,
    author: typeof data.author === "string" ? data.author.trim() : "",
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    cover_image:
      typeof data.cover_image === "string"
        ? data.cover_image
        : typeof data.image === "string"
          ? data.image
          : "",
    html: body ? markdown.render(body) : "",
    reading_minutes: Math.max(1, Math.ceil(words / 200)),
  };
}

function plainSummary(body: string): string {
  const first = body
    .split(/\n\s*\n/)
    .find((block) => block.trim() && !block.trim().startsWith("::"));
  return (first ?? "")
    .replace(/^#+\s*/gm, "")
    .replace(/[*_`>#]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export async function parsePage(slug: string, raw: string): Promise<SitePage> {
  const { data, content } = matter(raw);
  const body = content.trim();
  const parsed = body ? await parseMarkdown(body) : null;
  const heading = /^#\s+(.+)$/m.exec(body)?.[1]?.trim() ?? "";
  const segment = slug.split("/").pop() ?? slug;

  const title =
    (typeof data.title === "string" && data.title.trim()) || heading || sectionTitle(segment);
  const summary =
    (typeof data.description === "string" && data.description.trim()) ||
    plainSummary(body.replace(/^#\s+.*$/m, ""));
  const hidden = data.hidden === true;

  return {
    slug,
    path: `/${slug}`,
    title,
    summary,
    nav: typeof data.nav === "boolean" ? data.nav : !hidden,
    nav_label: typeof data.nav_label === "string" ? data.nav_label.trim() : "",
    order: typeof data.order === "number" ? data.order : 0,
    hidden,
    data:
      data.data && typeof data.data === "object" && !Array.isArray(data.data)
        ? (data.data as Record<string, unknown>)
        : {},
    mdc: parsed?.body ?? null,
  };
}

export async function readSiteContent(
  root_dir: string,
  section_ids: string[]
): Promise<SiteContent> {
  const sections: Record<string, SectionData> = {};

  for (const file of readMarkdownFiles(join(root_dir, "content", "sections"))) {
    const section_id = file.name.replace(/\.md$/i, "");
    sections[section_id] = parseSection(section_id, file.raw);
  }

  const section_order: string[] = [];
  for (const section_id of section_ids) {
    if (section_order.includes(section_id)) continue;
    section_order.push(section_id);
    if (!sections[section_id]) sections[section_id] = emptySection(section_id);
  }

  const faq_path = join(root_dir, "content", "faq.md");
  const faq: FaqEntry[] = existsSync(faq_path)
    ? parseFaqEntries(readFileSync(faq_path, "utf8")).map((entry) => ({
        question: entry.question,
        answer_markdown: entry.answer_markdown,
        answer_html: markdown.render(entry.answer_markdown),
      }))
    : [];

  const answers = readMarkdownFiles(join(root_dir, "content", "answers")).map((file) =>
    parseAnswerCard(file.name, file.raw)
  );

  const pages = (
    await Promise.all(
      readMarkdownTree(join(root_dir, "content", "pages")).map((file) =>
        parsePage(file.slug, file.raw)
      )
    )
  ).sort((a, b) => a.slug.localeCompare(b.slug));

  const articles = readMarkdownFiles(join(root_dir, "content", "articles"))
    .map((file) => parseArticle(file.name.replace(/\.md$/i, ""), file.raw))
    .sort((a, b) => (b.date || "").localeCompare(a.date || "") || a.title.localeCompare(b.title));

  return { section_order, sections, faq, answers, pages, articles };
}
