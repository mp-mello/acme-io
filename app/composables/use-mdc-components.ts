import type { DefineComponent } from "vue";

const modules = import.meta.glob<{ default: DefineComponent }>(
  ["../components/content/**/*.vue", "../components/custom/content/**/*.vue"],
  { eager: true }
);

function mdcName(path: string): string {
  return (path.split("/").pop() ?? "")
    .replace(/\.vue$/, "")
    .replace(/^mdc-/, "")
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/_/g, "-")
    .toLowerCase();
}

/** MDC tag → component map, e.g. "section-pricing" → MdcSectionPricing. */
export function useMdcComponents(): Record<string, DefineComponent> {
  const components: Record<string, DefineComponent> = {};
  for (const [path, module] of Object.entries(modules)) {
    if (module.default) components[mdcName(path)] = module.default;
  }
  return components;
}
