export default defineEventHandler((event) => {
  const { public: public_config } = useRuntimeConfig(event);
  const site_url = (
    (public_config.mello as { site_url?: string }).site_url ?? ""
  ).replace(/\/+$/, "");

  const lines = ["User-agent: *", "Allow: /"];
  if (site_url) lines.push("", `Sitemap: ${site_url}/sitemap.xml`);

  setHeader(event, "Content-Type", "text/plain; charset=utf-8");

  return `${lines.join("\n")}\n`;
});
