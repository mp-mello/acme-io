import { defineAsyncComponent, type Component } from "vue";

// Two registries, both discovered at build time so adding a file is the whole change:
//
// - Custom heroes live in app/components/custom/ (never touched by template updates).
//   They are loaded lazily: a custom hero can be arbitrarily heavy (3D scenes, video)
//   and only the selected one should ship.
// - Stock presets live in app/components/hero/presets/. They are eager because the
//   hero is the LCP element: an async chunk would hydrate after the rest of the page
//   and flash an empty hero. The set is small and shares one stylesheet.

type ComponentLoader = () => Promise<{ default: Component }>;

const custom_components = import.meta.glob("~/components/custom/*.vue") as Record<
  string,
  ComponentLoader
>;

const preset_components = import.meta.glob("~/components/hero/presets/*.vue", {
  eager: true,
  import: "default",
}) as Record<string, Component>;

function componentName(file_path: string): string {
  return file_path
    .split("/")
    .pop()!
    .replace(/\.vue$/, "")
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("");
}

const custom_registry: Record<string, Component> = Object.fromEntries(
  Object.entries(custom_components).map(([file_path, loader]) => [
    componentName(file_path),
    defineAsyncComponent(loader),
  ])
);

const preset_registry: Record<string, Component> = Object.fromEntries(
  Object.entries(preset_components).map(([file_path, component]) => [
    componentName(file_path),
    component,
  ])
);

export function resolveHeroComponent(name: string): Component | null {
  return custom_registry[name] ?? null;
}

export function heroComponentNames(): string[] {
  return Object.keys(custom_registry).sort();
}

export function resolveHeroPresetComponent(name: string): Component | null {
  return preset_registry[name] ?? null;
}

export function heroPresetComponentNames(): string[] {
  return Object.keys(preset_registry).sort();
}
