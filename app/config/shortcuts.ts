// Central keyboard shortcut map. Add a key here, then register it where it acts:
// - ui-sdk components with a `shortcut` prop (drawer/dialog/menu triggers) take it directly.
// - anywhere else, call useShortcut(key, handler, { description }) from @ui-sdk/vue/shortcuts.
export const shortcuts = {
  open_menu: "mod+k",
  focus_chat: "mod+j",
} as const;
