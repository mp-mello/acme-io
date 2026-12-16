import { site_config } from "../site.config";
import { site_settings } from "../site.settings";
import { site_style } from "../site.style";
import { site_zones } from "../site.zones";
import {
  SITE_SETTINGS_SCHEMA_VERSION,
  type DeepPartial,
  type SiteConfig,
  type SiteSettings,
  type SiteStyle,
  type SiteZones,
} from "./site";

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Leaf-present-wins merge: objects recurse, arrays and scalars replace. */
export function deepMerge<T>(base: T, override?: DeepPartial<T>): T {
  if (override === undefined) return base;
  if (Array.isArray(base) || Array.isArray(override)) return override as T;
  if (isPlainObject(base) && isPlainObject(override)) {
    const merged: Record<string, unknown> = { ...base };
    for (const [key, value] of Object.entries(override)) {
      if (value === undefined) continue;
      merged[key] = deepMerge(merged[key], value as never);
    }
    return merged as T;
  }
  return override as T;
}

export interface ResolvedSiteSettings {
  config: SiteConfig;
  style: SiteStyle;
  zones: SiteZones;
  settings: SiteSettings;
}

export interface SiteSettingsInput {
  config: SiteConfig;
  style: SiteStyle;
  zones: SiteZones;
  settings?: SiteSettings;
}

export function resolveSiteSettings(input: SiteSettingsInput): ResolvedSiteSettings {
  const settings = input.settings ?? { schema_version: SITE_SETTINGS_SCHEMA_VERSION };
  const identity = settings.identity ?? {};

  const config: SiteConfig = {
    ...input.config,
    name: identity.name ?? input.config.name,
    description: identity.description ?? input.config.description,
    suggested_chips: identity.suggested_chips ?? input.config.suggested_chips,
    theme: {
      ...input.config.theme,
      logo_url: identity.logo_url ?? input.config.theme.logo_url,
    },
  };

  return {
    config,
    style: deepMerge(input.style, settings.style),
    zones: deepMerge(input.zones, settings.zones),
    settings,
  };
}

export function readSiteSettings(): ResolvedSiteSettings {
  return resolveSiteSettings({
    config: site_config as SiteConfig,
    style: site_style as SiteStyle,
    zones: site_zones as SiteZones,
    settings: site_settings,
  });
}
