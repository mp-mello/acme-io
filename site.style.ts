// Presentation only. The seeder never writes this file, so template updates leave it alone.
// Branding (logo, colors, background) lives in site.config.ts.
export const site_style = {
  variant: "solid" as "glass" | "solid",
  density: "comfortable" as "comfortable" | "compact",
  // "system" follows the visitor's OS/browser preference; force with "light" or "dark".
  color_mode: "system" as "system" | "light" | "dark",
  // Optional overrides of site.config.ts theme colors. Keep empty to use the seeded branding.
  accent_color: "",
  accent_secondary_color: "",
  // Optional Google Font family name or CSS font stack. Empty uses the default Inter.
  font_family: "",
  // Any other CSS variable override, e.g. { "--chat-radius": "28px" }.
  tokens: {} as Record<string, string>,
};

export default site_style;
