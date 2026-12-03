// Application state: current view, chosen language, interface language and preferences.
import { STRINGS } from "../data/strings.js";
import { storage } from "../lib/storage.js";

const browserLang = (navigator.language || "it").toLowerCase().startsWith("it") ? "it" : "en";

export const state = {
  /** "home" | "notfound" | "setup" | "path" */
  view: "home",
  /** Catalog entry being studied */
  entry: null,
  /** Setup choices: {purpose, level, version, known} */
  opts: null,
  /** Built-in content of the entry, when it has a complete path */
  content: null,
  contentError: false,
  /** Last search text and its suggestions */
  query: "",
  sugg: [],
  webEntry: null,
  /** Mode bar: "study" | "examples" | "exercises" | "reference" */
  tab: "study",
  /** Open file in the explorer: a module id, "readme" or "claude" */
  mod: null,
  /** Text of the search inside the open path (sidebar) */
  sideQuery: "",
  confirmClear: false,
};

export const prefs = {
  ui: storage.get("ui", browserLang),
  theme: storage.get("theme", "auto"),
  size: storage.get("size", "normal"),
};

/** Strings for the current interface language. */
export const t = () => STRINGS[prefs.ui];

/** Picks the current language from a bilingual value ({it, en}) or returns plain values unchanged. */
export const tx = (value) => (value && typeof value === "object" ? (value[prefs.ui] ?? value.it ?? value.en) : value);

/** Saves one preference and returns it. */
export function setPref(key, value) {
  prefs[key] = value;
  storage.set(key, value);
  return value;
}

/** Applies theme, text size and document language to the <html> element. */
export function applyPrefs() {
  const root = document.documentElement;
  if (prefs.theme === "auto") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", prefs.theme);
  root.classList.toggle("large", prefs.size === "large");
  root.lang = prefs.ui;
}
