import tailwindcss from "@tailwindcss/vite";

// Injected by the platform at deploy (`bunny sites deploy --build --env ...`).
// Locally, put them in .env — Nuxt loads it into process.env.
// Never read these with import.meta.env: Vite only exposes NUXT_* names there.
const mello_site_token = process.env.MELLO_SITE_TOKEN ?? "";
const mello_api_origin = process.env.MELLO_API_ORIGIN ?? "";
const mello_site_url = process.env.MELLO_SITE_URL ?? "";
const mello_analytics_key = process.env.MELLO_ANALYTICS_KEY ?? "";
const mello_analytics_config_id = process.env.MELLO_ANALYTICS_CONFIG_ID ?? "";

// Production only frames the media modal's YouTube embed. In dev, Nuxt DevTools
// frames its own panels from the dev server origin, so allow 'self' there too.
const is_dev = process.env.NODE_ENV !== "production";
const frame_src = is_dev
  ? "'self' https://www.youtube-nocookie.com"
  : "https://www.youtube-nocookie.com";

export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",

  // modules/site-content.ts is registered automatically from the modules/ directory.
  modules: ["@ui-sdk/vue", "@nuxt/image", "@nuxtjs/mdc"],

  // Register components by file name so app/components/ui/glass-panel.vue is <GlassPanel>.
  components: [{ path: "~/components", pathPrefix: false }],

  css: ["~/assets/css/main.css", "~/assets/css/hero-presets.css"],

  vite: {
    plugins: [
      tailwindcss(),
      {
        // Nuxt routes dev requests to its Vite servers by the original URL
        // prefix, so a bare `/@id/<specifier>` (advertised by Vite DevTools for
        // dock client scripts like Vue Tracer) never reaches the client module
        // graph. Redirect to the `/_nuxt/`-prefixed form, which does.
        name: "mello:devtools-client-modules",
        apply: "serve",
        configureServer(server) {
          const base = server.config?.base ?? "";
          if (!base || base === "/") return;
          const prefix = base.replace(/\/$/, "");
          server.middlewares.use((req, res, next) => {
            if (req.url?.startsWith("/@id/")) {
              res.statusCode = 307;
              res.setHeader("Location", prefix + req.url);
              res.end();
              return;
            }
            next();
          });
        },
      },
    ],
  },

  image: {
    provider: "bunny",
    bunny: {
      baseURL: "/",
    },
  },

  runtimeConfig: {
    // Server-only: where the content compiler and the sitemap/llms.txt routes read markdown from.
    content_root: process.cwd(),
    public: {
      mello: {
        site_token: mello_site_token,
        api_origin: mello_api_origin,
        site_url: mello_site_url,
        analytics_key: mello_analytics_key,
        analytics_config_id: mello_analytics_config_id,
      },
    },
  },

  nitro: {
    preset: "static",
    prerender: {
      crawlLinks: true,
    },
  },

  app: {
    head: {
      htmlAttrs: { lang: "en" },
      meta: [
        { charset: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        {
          "http-equiv": "Content-Security-Policy",
          content: `frame-src ${frame_src}`,
        },
      ],
      link: [
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        { rel: "preconnect", href: "https://fonts.gstatic.com", crossorigin: "anonymous" },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap",
        },
        { rel: "icon", href: "/favicon.ico", sizes: "any" },
        { rel: "icon", href: "/logo.svg", type: "image/svg+xml" },
        { rel: "apple-touch-icon", href: "/apple-touch-icon-180x180.png" },
        { rel: "manifest", href: "/manifest.webmanifest" },
      ],
    },
  },
});
