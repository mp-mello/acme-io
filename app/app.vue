<script setup lang="ts">
const { config, style, theme_tokens, css_variables, site_url } = useSiteConfig();
const { resolved: color_mode } = useColorMode();

function absoluteUrl(url: string): string {
  if (!url) return "";
  if (/^https?:\/\//.test(url)) return url;
  if (!site_url) return url;
  return `${site_url}${url.startsWith("/") ? "" : "/"}${url}`;
}

const og_image = absoluteUrl(config.theme.logo_url);

function googleFontStylesheet(raw?: string): string {
  const family =
    raw
      ?.split(",")[0]
      ?.trim()
      .replace(/^['"]|['"]$/g, "") ?? "";
  if (!family || family.toLowerCase() === "inter") return "";
  if (!/^[A-Za-z0-9][A-Za-z0-9 &'-]*$/.test(family)) return "";
  const generic = new Set([
    "sans-serif",
    "serif",
    "monospace",
    "cursive",
    "fantasy",
    "system-ui",
    "ui-sans-serif",
    "ui-serif",
    "ui-monospace",
    "ui-rounded",
  ]);
  if (generic.has(family.toLowerCase())) return "";
  return `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family).replace(/%20/g, "+")}&display=swap`;
}

const override_font_stylesheet = googleFontStylesheet(style.font_family);
const structured_data = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: config.name,
  description: config.description,
  ...(og_image ? { logo: og_image } : {}),
  ...(config.theme.background_url ? { image: absoluteUrl(config.theme.background_url) } : {}),
};

useHead({
  title: config.name,
  link: [
    {
      rel: "alternate",
      type: "application/rss+xml",
      title: `${config.name} articles`,
      href: "/rss.xml",
    },
    ...(override_font_stylesheet
      ? [{ rel: "stylesheet" as const, href: override_font_stylesheet }]
      : []),
  ],
  meta: [
    { name: "description", content: config.description },
    { name: "theme-color", content: theme_tokens.primary_color },
    { name: "apple-mobile-web-app-capable", content: "yes" },
    { name: "apple-mobile-web-app-title", content: config.name },
    { name: "apple-mobile-web-app-status-bar-style", content: "default" },
    { name: "mobile-web-app-capable", content: "yes" },
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: config.name },
    { property: "og:title", content: config.name },
    { property: "og:description", content: config.description },
    ...(og_image
      ? [
          { property: "og:image", content: og_image },
          { property: "og:image:alt", content: config.name },
        ]
      : []),
    { name: "twitter:card", content: "summary" },
    { name: "twitter:title", content: config.name },
    { name: "twitter:description", content: config.description },
  ],
  script: [
    {
      type: "application/ld+json",
      innerHTML: JSON.stringify(structured_data),
    },
  ],
});
</script>

<template>
  <div
    class="site-shell"
    :data-chat-style="style.variant"
    :data-color-mode="color_mode"
    :data-density="style.density"
    :style="css_variables"
  >
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <AnalyticsConsent />
  </div>
</template>
