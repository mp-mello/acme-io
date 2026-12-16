import { getCurrentInstance, inject, provide } from "vue";

const PAGE_DATA_KEY = "site-page-data";

function componentKey(): string {
  const type = getCurrentInstance()?.type as { __name?: string } | undefined;
  return (type?.__name ?? "")
    .replace(/^Mdc/, "")
    .replace(/^Section/, "")
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .toLowerCase();
}

export function providePageData(data: Record<string, unknown>) {
  provide(PAGE_DATA_KEY, data);
}

/** Reads the page frontmatter `data` entry for this component (or an explicit name). */
export function usePageData<T = unknown>(name?: string): T | undefined {
  const data = inject<Record<string, unknown>>(PAGE_DATA_KEY, {}) ?? {};
  const key = name ?? componentKey();
  return key ? (data[key] as T | undefined) : undefined;
}
