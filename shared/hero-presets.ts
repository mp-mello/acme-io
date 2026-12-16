// Hero gallery: the stock layout catalog.
//
// This file is metadata only (no Vue imports) so the build, server routes and
// the platform's Customize panel can read the catalog without pulling in
// components. The matching Vue files live in app/components/hero/presets/ and
// are discovered by app/utils/hero-registry.ts.
//
// A site selects one preset through `zones.hero.layout` and tunes it through
// `zones.hero.props` (both are mergeable through site.settings.json).

export const HERO_PRESET_SCHEMA_VERSION = 1;

export const HERO_PRESET_CATEGORIES = [
  { id: "centered", label: "Centered" },
  { id: "image", label: "Image" },
  { id: "split", label: "Split" },
  { id: "announcement", label: "Announcement" },
  { id: "stats", label: "Stats" },
  { id: "gallery", label: "Gallery" },
  { id: "chat", label: "Chat" },
  { id: "proof", label: "Social proof" },
] as const;

export type HeroPresetCategory = (typeof HERO_PRESET_CATEGORIES)[number]["id"];

/**
 * The knob vocabulary. Keep it small: the platform renders a form from these
 * types, so a new type is a platform change, not just a template change.
 *
 * - text:    single-line string
 * - url:     single-line string holding a repo path or an absolute http(s) URL
 * - urls:    multi-line string, one URL per line
 * - boolean: checkbox
 * - select:  enum, rendered from `options`
 */
export type HeroPresetPropType = "text" | "url" | "urls" | "boolean" | "select";

export interface HeroPresetPropOption {
  value: string;
  label: string;
}

export interface HeroPresetProp {
  key: string;
  label: string;
  type: HeroPresetPropType;
  default: string | boolean;
  description?: string;
  options?: HeroPresetPropOption[];
}

export interface HeroPreset {
  /** Stable id stored in zones.hero.layout. Never rename a shipped id. */
  id: string;
  label: string;
  category: HeroPresetCategory;
  description: string;
  /** PascalCase file name in app/components/hero/presets/. */
  component: string;
  /** Gallery thumbnail: an absolute http(s) URL or a root-relative repo path
   *  (e.g. /gallery-thumbs/split.webp, served from this site). Empty means the
   *  panel renders a live preview instead. */
  thumbnail: string;
  props: HeroPresetProp[];
}

/** Props every stock preset receives from the hero zone. */
export interface HeroPresetSurfaceProps {
  media_url?: string;
  hero_props?: Record<string, unknown>;
  show_content?: boolean;
}

export const HERO_PRESETS: HeroPreset[] = [
  {
    id: "centered",
    label: "Centered",
    category: "centered",
    description: "Title, summary and an optional call to action, centered on the canvas.",
    component: "HeroCentered",
    thumbnail: "/gallery-thumbs/centered.webp",
    props: [
      { key: "show_summary", label: "Show summary", type: "boolean", default: true },
      { key: "cta_label", label: "Button label", type: "text", default: "" },
      { key: "cta_href", label: "Button link", type: "url", default: "" },
    ],
  },
  {
    id: "media",
    label: "Full-bleed image",
    category: "image",
    description: "The hero media as a full-bleed backdrop with copy over it.",
    component: "HeroMedia",
    thumbnail: "/gallery-thumbs/media.webp",
    props: [
      {
        key: "overlay",
        label: "Overlay",
        type: "select",
        default: "soft",
        options: [
          { value: "none", label: "None" },
          { value: "soft", label: "Soft" },
          { value: "strong", label: "Strong" },
        ],
      },
      {
        key: "align",
        label: "Copy position",
        type: "select",
        default: "left",
        options: [
          { value: "left", label: "Bottom left" },
          { value: "center", label: "Center" },
        ],
      },
      { key: "show_summary", label: "Show summary", type: "boolean", default: true },
    ],
  },
  {
    id: "split",
    label: "Split",
    category: "split",
    description: "Copy on one side, a tall image on the other.",
    component: "HeroSplit",
    thumbnail: "/gallery-thumbs/split.webp",
    props: [
      {
        key: "align",
        label: "Copy side",
        type: "select",
        default: "left",
        options: [
          { value: "left", label: "Copy left" },
          { value: "right", label: "Copy right" },
        ],
      },
      { key: "image", label: "Image", type: "url", default: "", description: "Falls back to the hero media." },
      { key: "image_alt", label: "Image description", type: "text", default: "" },
      { key: "show_summary", label: "Show summary", type: "boolean", default: true },
    ],
  },
  {
    id: "product",
    label: "Product spotlight",
    category: "split",
    description: "A product image beside its name, price and a shop button.",
    component: "HeroProduct",
    thumbnail: "/gallery-thumbs/product.webp",
    props: [
      { key: "image", label: "Product image", type: "url", default: "" },
      { key: "image_alt", label: "Image description", type: "text", default: "" },
      { key: "price", label: "Price", type: "text", default: "" },
      { key: "cta_label", label: "Button label", type: "text", default: "Shop now" },
      { key: "cta_href", label: "Button link", type: "url", default: "" },
      { key: "show_summary", label: "Show summary", type: "boolean", default: true },
    ],
  },
  {
    id: "badge",
    label: "Announcement",
    category: "announcement",
    description: "Centered copy preceded by a small announcement pill.",
    component: "HeroBadge",
    thumbnail: "/gallery-thumbs/badge.webp",
    props: [
      { key: "badge_label", label: "Badge text", type: "text", default: "New" },
      { key: "badge_href", label: "Badge link", type: "url", default: "" },
      { key: "show_summary", label: "Show summary", type: "boolean", default: true },
    ],
  },
  {
    id: "stats",
    label: "Stats",
    category: "stats",
    description: "Copy above a row of three headline numbers.",
    component: "HeroStats",
    thumbnail: "/gallery-thumbs/stats.webp",
    props: [
      { key: "stat_1_value", label: "Stat 1 value", type: "text", default: "12" },
      { key: "stat_1_label", label: "Stat 1 label", type: "text", default: "Years" },
      { key: "stat_2_value", label: "Stat 2 value", type: "text", default: "4.9" },
      { key: "stat_2_label", label: "Stat 2 label", type: "text", default: "Rating" },
      { key: "stat_3_value", label: "Stat 3 value", type: "text", default: "2k" },
      { key: "stat_3_label", label: "Stat 3 label", type: "text", default: "Customers" },
      { key: "show_summary", label: "Show summary", type: "boolean", default: true },
    ],
  },
  {
    id: "gallery",
    label: "Gallery band",
    category: "gallery",
    description: "Copy above a strip of images.",
    component: "HeroGallery",
    thumbnail: "/gallery-thumbs/gallery.webp",
    props: [
      {
        key: "images",
        label: "Images",
        type: "urls",
        default: "",
        description: "One image URL per line. Falls back to the hero media.",
      },
      { key: "show_summary", label: "Show summary", type: "boolean", default: true },
    ],
  },
  {
    id: "ask",
    label: "Ask box",
    category: "chat",
    description: "A single question input that sends straight into the site chat.",
    component: "HeroAsk",
    thumbnail: "/gallery-thumbs/ask.webp",
    props: [
      { key: "placeholder", label: "Placeholder", type: "text", default: "Ask anything…" },
      { key: "button_label", label: "Button label", type: "text", default: "Ask" },
      { key: "show_summary", label: "Show summary", type: "boolean", default: true },
    ],
  },
  {
    id: "showcase",
    label: "Showcase",
    category: "image",
    description: "Centered copy above a wide product screenshot.",
    component: "HeroShowcase",
    thumbnail: "/gallery-thumbs/showcase.webp",
    props: [
      {
        key: "image",
        label: "Screenshot",
        type: "url",
        default: "",
        description: "Falls back to the hero media.",
      },
      { key: "image_alt", label: "Image description", type: "text", default: "" },
      { key: "show_summary", label: "Show summary", type: "boolean", default: true },
    ],
  },
  {
    id: "logos",
    label: "Logo strip",
    category: "proof",
    description: "Copy followed by a row of customer or partner logos.",
    component: "HeroLogos",
    thumbnail: "/gallery-thumbs/logos.webp",
    props: [
      { key: "caption", label: "Caption", type: "text", default: "Trusted by" },
      {
        key: "logos",
        label: "Logos",
        type: "urls",
        default: "",
        description: "One image URL per line, up to eight.",
      },
      { key: "show_summary", label: "Show summary", type: "boolean", default: true },
    ],
  },
];

export const HERO_PRESET_IDS: string[] = HERO_PRESETS.map((preset) => preset.id);

export function heroPreset(preset_id: string): HeroPreset | undefined {
  return HERO_PRESETS.find((preset) => preset.id === preset_id);
}

export function heroPresetProp(preset_id: string, key: string): HeroPresetProp | undefined {
  return heroPreset(preset_id)?.props.find((prop) => prop.key === key);
}

/** Every knob at its catalog default, keyed by prop key. */
export function heroPresetDefaults(preset_id: string): Record<string, string | boolean> {
  const preset = heroPreset(preset_id);
  if (!preset) return {};
  return Object.fromEntries(preset.props.map((prop) => [prop.key, prop.default]));
}

/**
 * Keep only knobs the preset declares and only values of the declared type.
 * Unknown keys and wrong types are dropped instead of failing the render, so a
 * stale site.settings.json never breaks a site after a template update.
 */
export function normalizeHeroPresetProps(
  preset_id: string,
  raw?: Record<string, unknown>
): Record<string, string | boolean> {
  const preset = heroPreset(preset_id);
  if (!preset || !raw) return {};

  const normalized: Record<string, string | boolean> = {};
  for (const spec of preset.props) {
    const value = raw[spec.key];
    if (value === undefined || value === null) continue;

    if (spec.type === "boolean") {
      if (typeof value === "boolean") normalized[spec.key] = value;
      continue;
    }

    if (typeof value !== "string") continue;
    if (spec.type === "select" && !spec.options?.some((option) => option.value === value)) continue;
    normalized[spec.key] = value;
  }
  return normalized;
}

export interface HeroPreview {
  layout: string;
  props: Record<string, string | boolean>;
}

function firstQueryString(value: unknown): string {
  if (Array.isArray(value)) return typeof value[0] === "string" ? value[0] : "";
  return typeof value === "string" ? value : "";
}

/**
 * Parse the gallery's preview query (`?hero_layout=split&hero_props={"align":"right"}`).
 * Unknown layouts return null so the canonical hero stays untouched.
 */
export function readHeroPreview(layout_query: unknown, props_query: unknown): HeroPreview | null {
  const layout = firstQueryString(layout_query).trim();
  if (!layout || !heroPreset(layout)) return null;

  const raw = firstQueryString(props_query);
  let props: Record<string, unknown> = {};
  if (raw) {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        props = parsed as Record<string, unknown>;
      }
    } catch {
      // A malformed preview payload falls back to the preset defaults.
    }
  }

  return { layout, props: normalizeHeroPresetProps(layout, props) };
}
