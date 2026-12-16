// Capture one gallery thumbnail per stock hero preset.
//
// Runs against a live site (the dev server, or a preview deployment):
//   node scripts/capture-hero-thumbnails.mjs [base-url]
// (default base-url: http://127.0.0.1:3310 — `pnpm dev` on that port)
//
// For each preset id read from shared/hero-presets.ts it loads
// `/?hero_layout=<id>`, waits for the hero zone, and screenshots the
// `.hero-zone` element into public/gallery-thumbs/<id>.webp at a desktop
// viewport (1366px). Animated heroes ship a short loop as gif/animated webp
// later; replace the element screenshot with a recorded clip for those.
// Output files must match the repo-relative `thumbnail` paths in
// shared/hero-presets.ts, which the platform resolves against each site's
// preview zone.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

// The hero fills the first screen and centers its copy, so a shorter viewport
// tightens the composition: the gallery card crops the top of the thumbnail,
// which then lands on the eyebrow/title band instead of dead padding.
const VIEWPORT_WIDTH = 1366;
const VIEWPORT_HEIGHT = 560;

const repo_root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const preset_source = fs.readFileSync(path.join(repo_root, "shared/hero-presets.ts"), "utf8");
// Preset entries are the only `{`+newline+`id: "…",` blocks in the catalog.
const ids = [...preset_source.matchAll(/^\s*\{\n\s*id: "([a-z0-9-]+)",/gm)].map((m) => m[1]);
if (ids.length === 0) throw new Error("no preset ids found in shared/hero-presets.ts");
console.log("capturing", ids.length, "presets:", ids.join(", "));

const base_url = (process.argv[2] ?? "http://127.0.0.1:3310").replace(/\/+$/, "");
const out_dir = path.join(repo_root, "public/gallery-thumbs");
fs.mkdirSync(out_dir, { recursive: true });

const executable_path = process.env.PUPPETEER_EXECUTABLE_PATH
  ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";

const browser = await puppeteer.launch({
  executablePath: executable_path,
  headless: true,
  args: ["--hide-scrollbars", "--force-device-scale-factor=1", "--no-first-run", "--no-default-browser-check"],
});
const page = await browser.newPage();
await page.setViewport({ width: VIEWPORT_WIDTH, height: VIEWPORT_HEIGHT, deviceScaleFactor: 1 });

for (const id of ids) {
  // "networkidle0" never settles on a dev server (HMR/heartbeat connections),
  // so load, then wait for the hero itself and let media/layout settle.
  await page.goto(`${base_url}/?hero_layout=${id}`, { waitUntil: "load", timeout: 60000 });
  await page.waitForSelector(".hero-zone", { timeout: 30000 });
  await new Promise((resolve) => setTimeout(resolve, 700));
  const hero = await page.$(".hero-zone");
  const file = path.join(out_dir, `${id}.webp`);
  await hero.screenshot({ path: file, type: "webp", quality: 82 });
  console.log(id.padEnd(10), fs.statSync(file).size, "bytes");
}

await browser.close();
console.log("done →", out_dir);
