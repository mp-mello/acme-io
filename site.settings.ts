import settings from "./site.settings.json";
import type { SiteSettings } from "./shared/site";

// site.settings.json is written by the Mello platform's Customize UI, never by
// this template. The checked-in { "schema_version": 1 } stands in for an absent
// file: no overrides.
export const site_settings = settings as SiteSettings;
export default site_settings;
