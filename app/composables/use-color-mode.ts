export type VisitorColorMode = "light" | "dark" | null;

const VISITOR_KEY = "mello_color_mode";

export function useColorMode() {
  const { style } = useSiteConfig();
  const site_mode = style.color_mode ?? "system";

  const visitor_mode = useState<VisitorColorMode>("mello-visitor-color-mode", () => null);

  onMounted(() => {
    const stored = window.localStorage.getItem(VISITOR_KEY);
    if (stored === "light" || stored === "dark") visitor_mode.value = stored;
  });

  const resolved = computed(() => visitor_mode.value ?? site_mode);
  const next = computed<"light" | "dark" | "system">(() =>
    visitor_mode.value === null ? "light" : visitor_mode.value === "light" ? "dark" : "system"
  );
  const next_label = computed(() =>
    next.value === "light"
      ? "Switch to light"
      : next.value === "dark"
        ? "Switch to dark"
        : "Use system theme"
  );

  function cycle() {
    const next: VisitorColorMode =
      visitor_mode.value === null ? "light" : visitor_mode.value === "light" ? "dark" : null;
    visitor_mode.value = next;
    if (!import.meta.client) return;
    if (next) window.localStorage.setItem(VISITOR_KEY, next);
    else window.localStorage.removeItem(VISITOR_KEY);
  }

  return { resolved, next, next_label, visitor_mode, cycle };
}
