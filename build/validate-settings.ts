import { SITE_SETTINGS_SCHEMA_VERSION } from "../shared/site";
import { HERO_PRESET_IDS, heroPreset } from "../shared/hero-presets";

export interface SettingsValidationResult {
  errors: string[];
}

const STYLE_VARIANTS = ["glass", "solid"];
const DENSITIES = ["comfortable", "compact"];
const COLOR_MODES = ["system", "light", "dark"];
const HERO_MODES = ["solid", "gradient", "image", "video", "scroll-frames", "interactive"];
const MENU_ACTIONS = ["start-chat", "new-chat"];
const CHAT_FEATURES = ["human_handoff", "support", "voice", "attachments"];

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function checkKeys(
  value: Record<string, unknown>,
  allowed: string[],
  where: string,
  errors: string[]
) {
  for (const key of Object.keys(value)) {
    if (!allowed.includes(key)) errors.push(`${where}: unknown key "${key}"`);
  }
}

function checkString(value: unknown, where: string, errors: string[]) {
  if (value !== undefined && typeof value !== "string") {
    errors.push(`${where}: expected a string`);
  }
}

function checkBoolean(value: unknown, where: string, errors: string[]) {
  if (value !== undefined && typeof value !== "boolean") {
    errors.push(`${where}: expected a boolean`);
  }
}

function checkStringArray(value: unknown, where: string, errors: string[]) {
  if (value === undefined) return;
  if (!Array.isArray(value) || value.some((entry) => typeof entry !== "string")) {
    errors.push(`${where}: expected an array of strings`);
  }
}

function checkEnum(
  value: unknown,
  allowed: string[],
  where: string,
  errors: string[]
) {
  if (value !== undefined && !allowed.includes(String(value))) {
    errors.push(`${where}: expected one of ${allowed.join(", ")}`);
  }
}

export function validateSiteSettings(value: unknown): SettingsValidationResult {
  const errors: string[] = [];

  if (!isObject(value)) {
    return { errors: ["site.settings.json: expected a JSON object"] };
  }

  checkKeys(value, ["schema_version", "identity", "style", "zones"], "site.settings.json", errors);
  if (value.schema_version !== SITE_SETTINGS_SCHEMA_VERSION) {
    errors.push(`site.settings.json: schema_version must be ${SITE_SETTINGS_SCHEMA_VERSION}`);
  }

  if (value.identity !== undefined) {
    if (!isObject(value.identity)) {
      errors.push("identity: expected an object");
    } else {
      checkKeys(
        value.identity,
        ["name", "description", "logo_url", "suggested_chips"],
        "identity",
        errors
      );
      checkString(value.identity.name, "identity.name", errors);
      checkString(value.identity.description, "identity.description", errors);
      checkString(value.identity.logo_url, "identity.logo_url", errors);
      if (
        typeof value.identity.logo_url === "string" &&
        value.identity.logo_url &&
        !/^https?:\/\//.test(value.identity.logo_url)
      ) {
        errors.push("identity.logo_url: expected an absolute http(s) URL");
      }
      if (value.identity.suggested_chips !== undefined) {
        if (
          !Array.isArray(value.identity.suggested_chips) ||
          value.identity.suggested_chips.some((chip) => typeof chip !== "string")
        ) {
          errors.push("identity.suggested_chips: expected an array of strings");
        } else {
          value.identity.suggested_chips.forEach((chip, index) => {
            if (!chip.trim()) errors.push(`identity.suggested_chips[${index}]: empty chip`);
            if (chip.length > 100) {
              errors.push(`identity.suggested_chips[${index}]: over the 100 character limit`);
            }
          });
        }
      }
    }
  }

  if (value.style !== undefined) {
    if (!isObject(value.style)) {
      errors.push("style: expected an object");
    } else {
      checkKeys(
        value.style,
        [
          "variant",
          "density",
          "color_mode",
          "accent_color",
          "accent_secondary_color",
          "background_color",
          "font_family",
          "tokens",
        ],
        "style",
        errors
      );
      checkEnum(value.style.variant, STYLE_VARIANTS, "style.variant", errors);
      checkEnum(value.style.density, DENSITIES, "style.density", errors);
      checkEnum(value.style.color_mode, COLOR_MODES, "style.color_mode", errors);
      checkString(value.style.accent_color, "style.accent_color", errors);
      checkString(value.style.accent_secondary_color, "style.accent_secondary_color", errors);
      checkString(value.style.background_color, "style.background_color", errors);
      checkString(value.style.font_family, "style.font_family", errors);
      if (value.style.tokens !== undefined) {
        if (!isObject(value.style.tokens)) {
          errors.push("style.tokens: expected an object of CSS variables");
        } else {
          for (const [key, token] of Object.entries(value.style.tokens)) {
            if (typeof token !== "string") errors.push(`style.tokens.${key}: expected a string`);
          }
        }
      }
    }
  }

  if (value.zones !== undefined) {
    if (!isObject(value.zones)) {
      errors.push("zones: expected an object");
    } else {
      checkKeys(value.zones, ["hero", "menu", "chat"], "zones", errors);

      if (value.zones.hero !== undefined) {
        if (!isObject(value.zones.hero)) {
          errors.push("zones.hero: expected an object");
        } else {
          checkKeys(
            value.zones.hero,
            ["mode", "media_url", "component", "layout", "props", "show_content"],
            "zones.hero",
            errors
          );
          checkEnum(value.zones.hero.mode, HERO_MODES, "zones.hero.mode", errors);
          checkString(value.zones.hero.media_url, "zones.hero.media_url", errors);
          checkString(value.zones.hero.component, "zones.hero.component", errors);
          checkBoolean(value.zones.hero.show_content, "zones.hero.show_content", errors);

          const layout = value.zones.hero.layout;
          if (layout !== undefined) {
            if (typeof layout !== "string") {
              errors.push("zones.hero.layout: expected a string");
            } else if (layout && !HERO_PRESET_IDS.includes(layout)) {
              errors.push(`zones.hero.layout: expected one of ${HERO_PRESET_IDS.join(", ")}`);
            }
          }

          if (value.zones.hero.props !== undefined) {
            if (!isObject(value.zones.hero.props)) {
              errors.push("zones.hero.props: expected an object of preset knobs");
            } else {
              const preset = typeof layout === "string" ? heroPreset(layout) : undefined;
              if (!preset && Object.keys(value.zones.hero.props).length) {
                errors.push("zones.hero.props: requires a known zones.hero.layout");
              }
              for (const [key, knob] of Object.entries(value.zones.hero.props)) {
                const spec = preset?.props.find((prop) => prop.key === key);
                if (!spec) {
                  errors.push(`zones.hero.props.${key}: unknown knob`);
                  continue;
                }
                if (spec.type === "boolean") {
                  checkBoolean(knob, `zones.hero.props.${key}`, errors);
                } else if (spec.type === "select") {
                  checkEnum(
                    knob,
                    spec.options?.map((option) => option.value) ?? [],
                    `zones.hero.props.${key}`,
                    errors
                  );
                } else {
                  checkString(knob, `zones.hero.props.${key}`, errors);
                }
              }
            }
          }
        }
      }

      if (value.zones.menu !== undefined) {
        if (!isObject(value.zones.menu)) {
          errors.push("zones.menu: expected an object");
        } else {
          checkKeys(
            value.zones.menu,
            ["nav", "cta", "pinned", "prompts", "actions", "pages"],
            "zones.menu",
            errors
          );
          checkStringArray(value.zones.menu.nav, "zones.menu.nav", errors);
          checkStringArray(value.zones.menu.pinned, "zones.menu.pinned", errors);
          checkStringArray(value.zones.menu.prompts, "zones.menu.prompts", errors);
          if (value.zones.menu.cta !== undefined && value.zones.menu.cta !== null) {
            if (!isObject(value.zones.menu.cta)) {
              errors.push("zones.menu.cta: expected an object or null");
            } else {
              checkKeys(value.zones.menu.cta, ["label", "to"], "zones.menu.cta", errors);
              checkString(value.zones.menu.cta.label, "zones.menu.cta.label", errors);
              checkString(value.zones.menu.cta.to, "zones.menu.cta.to", errors);
            }
          }
          if (value.zones.menu.actions !== undefined) {
            if (
              !Array.isArray(value.zones.menu.actions) ||
              value.zones.menu.actions.some(
                (action) => !MENU_ACTIONS.includes(String(action))
              )
            ) {
              errors.push(`zones.menu.actions: expected ${MENU_ACTIONS.join(" or ")}`);
            }
          }
          if (
            value.zones.menu.pages !== undefined &&
            value.zones.menu.pages !== "all" &&
            (!Array.isArray(value.zones.menu.pages) ||
              value.zones.menu.pages.some((page) => typeof page !== "string"))
          ) {
            errors.push('zones.menu.pages: expected "all" or an array of routes');
          }
        }
      }

      if (value.zones.chat !== undefined) {
        if (!isObject(value.zones.chat)) {
          errors.push("zones.chat: expected an object");
        } else {
          checkKeys(value.zones.chat, ["position", "features"], "zones.chat", errors);
          if (
            value.zones.chat.position !== undefined &&
            value.zones.chat.position !== "bottom-center"
          ) {
            errors.push('zones.chat.position: expected "bottom-center"');
          }
          if (value.zones.chat.features !== undefined) {
            if (!isObject(value.zones.chat.features)) {
              errors.push("zones.chat.features: expected an object");
            } else {
              checkKeys(
                value.zones.chat.features,
                CHAT_FEATURES,
                "zones.chat.features",
                errors
              );
              for (const feature of CHAT_FEATURES) {
                checkBoolean(
                  value.zones.chat.features[feature],
                  `zones.chat.features.${feature}`,
                  errors
                );
              }
            }
          }
        }
      }
    }
  }

  return { errors };
}
