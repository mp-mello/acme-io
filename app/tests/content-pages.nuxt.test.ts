import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, expect, test } from "vitest";
import { readSiteContent } from "~~/build/content-parser";

let root = "";

function page(path: string, source: string) {
  const file = join(root, "content", "pages", path);
  mkdirSync(join(file, ".."), { recursive: true });
  writeFileSync(file, source);
}

afterEach(() => {
  if (root) rmSync(root, { recursive: true, force: true });
  root = "";
});

test("nested pages keep their path, frontmatter and MDC body", async () => {
  root = mkdtempSync(join(tmpdir(), "mello-pages-"));
  page(
    "guides/how-to.md",
    [
      "---",
      "title: How to use chat",
      "description: Asking questions",
      "nav_label: Chat",
      "order: 2",
      "data:",
      "  pricing:",
      "    items:",
      "      - name: Landing page",
      "        price: 720",
      "---",
      "",
      "Body copy.",
      "",
      "::section-pricing",
      "::",
      "",
    ].join("\n")
  );
  page("guides.md", "---\ntitle: Guides\n---\n\nIndex copy.\n");

  const content = await readSiteContent(root, []);
  const nested = content.pages.find((entry) => entry.slug === "guides/how-to");

  expect(content.pages.map((entry) => entry.slug)).toEqual(["guides", "guides/how-to"]);
  expect(nested?.path).toBe("/guides/how-to");
  expect(nested?.title).toBe("How to use chat");
  expect(nested?.summary).toBe("Asking questions");
  expect(nested?.nav_label).toBe("Chat");
  expect(nested?.order).toBe(2);
  expect(nested?.nav).toBe(true);
  expect(nested?.data).toEqual({ pricing: { items: [{ name: "Landing page", price: 720 }] } });
  expect(JSON.stringify(nested?.mdc)).toContain("section-pricing");
});

test("hidden pages are routable but leave the menu", async () => {
  root = mkdtempSync(join(tmpdir(), "mello-pages-"));
  page("secret.md", "---\ntitle: Secret\nhidden: true\n---\n\nBody.\n");

  const content = await readSiteContent(root, []);
  expect(content.pages[0]?.hidden).toBe(true);
  expect(content.pages[0]?.nav).toBe(false);
});
