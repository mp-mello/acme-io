export interface SiteThemeConfig {
  primary_color: string;
  secondary_color: string;
  background_url: string;
  logo_url: string;
}

export interface SiteConfig {
  name: string;
  description: string;
  theme: SiteThemeConfig;
  content_sections: string[];
  agent_persona: string;
  suggested_chips: string[];
}

export type ChatStyleVariant = "glass" | "solid";
export type ChatColorMode = "system" | "light" | "dark";
export type HeroMode = "solid" | "gradient" | "image" | "video" | "scroll-frames" | "interactive";
export type MenuAction = "start-chat" | "new-chat";

export interface SiteZones {
  hero: {
    mode: HeroMode;
    media_url: string;
    component: string;
    /** Stock hero preset id from shared/hero-presets.ts. Empty renders the stock media hero. */
    layout: string;
    /** Preset knobs; keys and types come from the preset's catalog entry. */
    props: Record<string, unknown>;
    show_content: boolean;
  };
  menu: {
    nav: string[];
    cta: { label: string; to: string } | null;
    pinned: string[];
    prompts: string[];
    actions: MenuAction[];
    pages: "all" | string[];
  };
  chat: {
    position: "bottom-center";
    features: {
      human_handoff: boolean;
      support: boolean;
      voice: boolean;
      attachments: boolean;
    };
  };
}
export type ChatDensity = "comfortable" | "compact";

export interface SiteStyle {
  variant: ChatStyleVariant;
  density: ChatDensity;
  color_mode?: ChatColorMode;
  accent_color?: string;
  accent_secondary_color?: string;
  /** Overrides the page canvas for both chat variants. */
  background_color?: string;
  /** Google Font family name or CSS font-family stack; empty uses Inter. */
  font_family?: string;
  tokens: Record<string, string>;
}

export type DeepPartial<T> = T extends (infer U)[]
  ? U[]
  : T extends object
    ? { [K in keyof T]?: DeepPartial<T[K]> }
    : T;

export const SITE_SETTINGS_SCHEMA_VERSION = 1;

export interface SiteSettingsIdentity {
  name?: string;
  description?: string;
  logo_url?: string;
  suggested_chips?: string[];
}

export interface SiteSettings {
  schema_version: number;
  identity?: SiteSettingsIdentity;
  style?: DeepPartial<SiteStyle>;
  zones?: DeepPartial<SiteZones>;
}

export type SiteCardKind =
  | "answer_card"
  | "link"
  | "booking_form"
  | "contact_form";

export interface SiteCardAction {
  label: string;
  url: string;
  variant?: "primary" | "secondary" | "link";
}

export interface SiteContentCard {
  kind: SiteCardKind;
  title?: string;
  body_markdown?: string;
  media_refs?: string[];
  actions?: SiteCardAction[];
}

export type ChatTier = "L0" | "L1" | "L2" | "fallback";

export interface SiteChatResponse {
  answer: string;
  cards: SiteContentCard[];
  follow_up_chips: string[];
  tier: ChatTier;
  intent: string | null;
  tokens: number;
  cost_usd: number;
  stream_cosmetic: boolean;
}

export interface FaqEntry {
  question: string;
  answer_markdown: string;
  answer_html: string;
}

export interface SectionItem {
  title: string;
  meta?: string;
  body?: string;
  body_html?: string;
  href?: string;
  image?: string;
}

export interface SectionData {
  id: string;
  title: string;
  summary: string;
  html: string;
  items: SectionItem[];
  source: "markdown" | "generated";
}

export interface AnswerCardData {
  id: string;
  question_aliases: string[];
  follow_up_chips: string[];
  body_markdown: string;
  body_html: string;
  media_refs: string[];
  actions: SiteCardAction[];
}

import type { MDCRoot } from "@nuxtjs/mdc";

export interface SitePage {
  /** Nested path without a leading slash, e.g. "guides/how-to". */
  slug: string;
  /** Routable path, e.g. "/guides/how-to". */
  path: string;
  title: string;
  summary: string;
  /** Whether the page is listed in the menu (default true unless hidden). */
  nav: boolean;
  nav_label: string;
  order: number;
  hidden: boolean;
  /** Frontmatter `data`, keyed by MDC component name. */
  data: Record<string, unknown>;
  /** Parsed MDC body, rendered by MDCRenderer. */
  mdc: MDCRoot | null;
}

export interface SiteArticle {
  slug: string;
  title: string;
  summary: string;
  date: string;
  author: string;
  tags: string[];
  cover_image: string;
  html: string;
  reading_minutes: number;
}

export interface SiteContent {
  section_order: string[];
  sections: Record<string, SectionData>;
  faq: FaqEntry[];
  answers: AnswerCardData[];
  pages: SitePage[];
  articles: SiteArticle[];
}

export const PAGE_ROUTES = [
  "/",
  "/how-it-works",
  "/customize",
  "/content",
  "/publishing",
  "/articles",
  "/pricing",
  "/contact",
  "/about",
  "/works",
  "/privacy",
  "/terms",
] as const;

export type PageRoute = (typeof PAGE_ROUTES)[number];

export const PAGE_TITLES: Record<PageRoute, string> = {
  "/": "Chat",
  "/how-it-works": "How it works",
  "/customize": "Customize",
  "/content": "Content & answers",
  "/publishing": "Publishing",
  "/articles": "Articles",
  "/pricing": "Plans & AI cost",
  "/contact": "Get help",
  "/about": "About",
  "/works": "Works",
  "/privacy": "Privacy",
  "/terms": "Terms",
};

const SECTION_PAGE: Record<string, string> = {
  hero: "/",
  how_it_works: "/how-it-works",
  faq: "/how-it-works",
  customize: "/customize",
  content_answers: "/content",
  publishing: "/publishing",
  about: "/about",
  about_team: "/about",
  testimonials: "/about",
  services: "/works",
  works: "/works",
  showcase: "/works",
  features: "/works",
  gallery: "/works",
  stats: "/works",
  menu_highlights: "/works",
  featured_products: "/works",
  categories: "/works",
  pricing: "/pricing",
  contact: "/contact",
  booking: "/contact",
  reservations: "/contact",
  newsletter: "/contact",
  privacy: "/privacy",
  terms: "/terms",
};

export const CHAT_STYLE_VARIANTS: ChatStyleVariant[] = ["glass", "solid"];

/** Matches the platform's chat API `question` limit. */
export const MAX_QUESTION_LENGTH = 1000;

export function pageRouteForSection(section_id: string): string {
  return SECTION_PAGE[section_id] ?? `/section/${section_id}`;
}

/** True for http(s) URLs, which must not go through the Bunny image provider. */
export function isAbsoluteUrl(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

export function sectionTitle(section_id: string): string {
  return section_id
    .split(/[_-]/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function prerenderRoutes(section_ids: string[]): string[] {
  const routes = new Set<string>(PAGE_ROUTES);
  for (const section_id of section_ids) {
    routes.add(pageRouteForSection(section_id));
  }
  routes.add("/sitemap.xml");
  routes.add("/llms.txt");
  routes.add("/rss.xml");
  routes.add("/robots.txt");
  routes.add("/manifest.webmanifest");
  routes.add("/.well-known/agent.json");
  return [...routes];
}
