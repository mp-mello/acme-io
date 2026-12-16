import { mergeThemeTokens, type SiteThemeTokens } from "@mello-sdk/site-shell";
import { readSiteSettings } from "~~/shared/site-settings";

export { readSiteSettings };

export function useSiteConfig() {
  const runtime = useRuntimeConfig();
  const { config, style, zones, settings } = readSiteSettings();
  const site_url = (
    (runtime.public.mello as { site_url?: string }).site_url ?? ""
  ).replace(/\/+$/, "");

  const theme_tokens: SiteThemeTokens = mergeThemeTokens({
    primary_color: style.accent_color || config.theme?.primary_color,
    secondary_color: style.accent_secondary_color || config.theme?.secondary_color,
    background_url: config.theme?.background_url,
    logo_url: config.theme?.logo_url,
  });

  const font_family = style.font_family?.trim();
  const font_stack = font_family
    ? `${font_family}, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`
    : "";

  const css_variables: Record<string, string> = {
    "--brand-primary": theme_tokens.primary_color,
    "--brand-secondary": theme_tokens.secondary_color,
    "--theme-radius": theme_tokens.corner_radius,
    "--theme-blur": `${theme_tokens.glass_blur_px}px`,
    "--theme-opacity": String(theme_tokens.glass_opacity),
    ...style.tokens,
    ...(font_stack ? { "--site-font-family": font_stack } : {}),
    ...(style.background_color ? { "--chat-canvas": style.background_color } : {}),
  };

  return { config, style, zones, settings, theme_tokens, css_variables, site_url };
}
