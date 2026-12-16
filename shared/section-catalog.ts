// The stock section inventory. `section-renderer.vue` maps `component` to a real Vue
// component, and the content validator checks `content_sections` against this catalog.

export type SectionComponentName =
  | "SectionHero"
  | "SectionServices"
  | "SectionWorks"
  | "SectionGallery"
  | "SectionStats"
  | "SectionPricing"
  | "SectionFaq"
  | "SectionContact"
  | "SectionBooking"
  | "SectionGeneric";

export interface SectionCatalogEntry {
  id: string;
  label: string;
  component: SectionComponentName;
  /** Markdown the section reads. Omit for a generated/empty section. */
  source?: string;
  variants?: string[];
  summary: string;
  use_when: string;
}

export const SECTION_CATALOG: SectionCatalogEntry[] = [
  {
    id: "hero",
    label: "Hero",
    component: "SectionHero",
    source: "content/sections/hero.md",
    variants: ["solid", "gradient", "image", "video", "scroll-frames", "interactive"],
    summary: "Full-viewport opening with the site's title, summary and background.",
    use_when: "Always, once, as the first section of the home page.",
  },
  {
    id: "services",
    label: "Services",
    component: "SectionServices",
    source: "content/sections/services.md",
    variants: ["cards", "services"],
    summary: "What the business offers, as cards with meta and links.",
    use_when: "A business has distinct services, treatments or menu items.",
  },
  {
    id: "features",
    label: "Features",
    component: "SectionServices",
    source: "content/sections/features.md",
    variants: ["cards", "services"],
    summary: "Product or platform capabilities as cards.",
    use_when: "A product or help page needs to explain what it does.",
  },
  {
    id: "menu_highlights",
    label: "Menu highlights",
    component: "SectionServices",
    source: "content/sections/menu_highlights.md",
    variants: ["cards", "services"],
    summary: "Signature dishes or drinks.",
    use_when: "A restaurant wants a short menu teaser rather than every item.",
  },
  {
    id: "featured_products",
    label: "Featured products",
    component: "SectionServices",
    source: "content/sections/featured_products.md",
    variants: ["cards", "services"],
    summary: "A selection of products.",
    use_when: "A shop wants to highlight a few items.",
  },
  {
    id: "categories",
    label: "Categories",
    component: "SectionServices",
    source: "content/sections/categories.md",
    variants: ["cards", "services"],
    summary: "Product or content categories.",
    use_when: "A store or gallery needs a top-level index.",
  },
  {
    id: "works",
    label: "Works",
    component: "SectionWorks",
    source: "content/sections/works.md",
    variants: ["works", "cards"],
    summary: "Selected projects or case studies.",
    use_when: "A portfolio or agency wants project cards.",
  },
  {
    id: "showcase",
    label: "Showcase",
    component: "SectionWorks",
    source: "content/sections/showcase.md",
    variants: ["works", "cards"],
    summary: "A broader set of examples.",
    use_when: "There are more projects than fit in Works.",
  },
  {
    id: "gallery",
    label: "Gallery",
    component: "SectionGallery",
    source: "content/sections/gallery.md",
    variants: ["gallery"],
    summary: "A visual grid of images.",
    use_when: "Photos carry the story: spaces, food, products, events.",
  },
  {
    id: "stats",
    label: "Stats",
    component: "SectionStats",
    source: "content/sections/stats.md",
    variants: ["stats"],
    summary: "A few large numbers that build trust.",
    use_when: "There are real numbers, like years open, clients served or projects shipped.",
  },
  {
    id: "pricing",
    label: "Pricing",
    component: "SectionPricing",
    source: "content/sections/pricing.md",
    variants: ["pricing"],
    summary: "Plans or price ranges.",
    use_when: "The business sells packages or has clear price tiers.",
  },
  {
    id: "faq",
    label: "FAQ",
    component: "SectionFaq",
    source: "content/faq.md",
    summary: "Questions generated from the site's FAQ content records.",
    use_when: "Almost always: it answers repeated questions and renders the FAQ page.",
  },
  {
    id: "contact",
    label: "Contact",
    component: "SectionContact",
    source: "content/sections/contact.md",
    variants: ["cards"],
    summary: "Email, phone, address and a route into the chat.",
    use_when: "Always, near the end of the page.",
  },
  {
    id: "about",
    label: "About",
    component: "SectionGeneric",
    source: "content/sections/about.md",
    summary: "Who you are, in a paragraph or two.",
    use_when: "There is a real story or point of view worth telling.",
  },
  {
    id: "about_team",
    label: "Team",
    component: "SectionGeneric",
    source: "content/sections/about_team.md",
    summary: "People behind the business.",
    use_when: "Faces and roles matter to trust.",
  },
  {
    id: "testimonials",
    label: "Testimonials",
    component: "SectionGeneric",
    source: "content/sections/testimonials.md",
    summary: "Quotes from customers.",
    use_when: "There are real quotes to show.",
  },
  {
    id: "booking",
    label: "Booking",
    component: "SectionBooking",
    source: "content/sections/booking.md",
    summary: "A route to the booking form or chat.",
    use_when: "Appointments or reservations are part of the business.",
  },
  {
    id: "reservations",
    label: "Reservations",
    component: "SectionGeneric",
    source: "content/sections/reservations.md",
    summary: "A route to table reservations.",
    use_when: "A restaurant or venue takes reservations.",
  },
  {
    id: "newsletter",
    label: "Newsletter",
    component: "SectionGeneric",
    source: "content/sections/newsletter.md",
    summary: "An email signup block.",
    use_when: "The owner actually sends a newsletter.",
  },
  {
    id: "how_it_works",
    label: "How it works",
    component: "SectionGeneric",
    source: "content/sections/how_it_works.md",
    summary: "The answer-engine explanation page.",
    use_when: "The site explains itself, like this help guide.",
  },
  {
    id: "customize",
    label: "Customize",
    component: "SectionGeneric",
    source: "content/sections/customize.md",
    summary: "Branding, styles and zones.",
    use_when: "The site explains how to change it.",
  },
  {
    id: "content_answers",
    label: "Content & answers",
    component: "SectionGeneric",
    source: "content/sections/content_answers.md",
    summary: "Content formats and chat answers.",
    use_when: "The site explains its content model.",
  },
  {
    id: "publishing",
    label: "Publishing",
    component: "SectionGeneric",
    source: "content/sections/publishing.md",
    summary: "Build, deploy, domains and rollback.",
    use_when: "The site explains how it goes live.",
  },
  {
    id: "privacy",
    label: "Privacy",
    component: "SectionGeneric",
    source: "content/sections/privacy.md",
    summary: "Starter privacy policy.",
    use_when: "Always, linked from the footer.",
  },
  {
    id: "terms",
    label: "Terms",
    component: "SectionGeneric",
    source: "content/sections/terms.md",
    summary: "Starter terms of use.",
    use_when: "Always, linked from the footer.",
  },
];

export const SECTION_CATALOG_BY_ID: Record<string, SectionCatalogEntry> = Object.fromEntries(
  SECTION_CATALOG.map((entry) => [entry.id, entry])
);
