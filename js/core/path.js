// The learning path of the current entry: its modules, their file names and their content.
import { BY_ID, FULL } from "../data/catalog.js";
import { FILES, FW_MODULES, LANG_MODULES } from "../data/outlines.js";
import { prefs, state, t } from "./state.js";

const cache = {};

/** Loads content/<id>.json for languages with a complete path; null for the others. */
export async function loadContent(id) {
  if (!FULL.includes(id)) return null;
  if (!cache[id]) {
    const res = await fetch(`content/${id}.json`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    cache[id] = await res.json();
  }
  return cache[id];
}

/**
 * One variant (JavaScript or TypeScript) of a path that has them: its outline, modules, guide, highlighting
 * language and file extension, on top of the shared fields. Paths without variants are returned unchanged.
 */
export function withVariant(content, variant) {
  if (!content?.v) return content;
  const name = content.v[variant] ? variant : content.variant;
  return { ...content, ...content.v[name], variant: name };
}

/** Content already loaded for `id`, without fetching. */
export const cachedContent = (id) => cache[id] || null;

/** Whether the current entry has its built-in content loaded. */
export const hasBuiltInContent = () => FULL.includes(state.entry.i) && !!state.content;

/** Modules of the current path: the content's own outline, or the shared language/framework structure. */
export function modules() {
  const { content, entry } = state;
  if (content?.outline && entry && content.id === entry.i) return content.outline;
  return entry && entry.k !== "l" ? FW_MODULES : LANG_MODULES;
}

export const findModule = (id) => modules().find((m) => m.id === id);

/** Module title in the interface language. */
export const moduleTitle = (m) => m[prefs.ui][0];

/** Built-in content of a module, or null for guided paths. */
export const moduleContent = (m) => (hasBuiltInContent() ? state.content.modules[m.id] : null);

/** Modules up to this level are marked as review for the chosen level. */
export const reviewUntil = () => [0, 0, 1, 2][state.opts.level] ?? 0;

const fileExtension = () => {
  const e = state.entry;
  if (state.content?.x && state.content.id === e.i) return state.content.x;
  return e.x || (e.b && BY_ID[e.b]?.x) || ".md";
};

/** Explorer file name of a module, e.g. "03_controllo_flusso.py". */
export function fileName(m) {
  const names = m.f || FILES[m.id] || [m.id, m.id];
  const n = String(modules().indexOf(m) + 1).padStart(2, "0");
  return `${n}_${names[prefs.ui === "it" ? 0 : 1]}${fileExtension()}`;
}

/** File name shown in the tab bar and breadcrumbs for the current view. */
export function currentFileName() {
  const l = t();
  if (state.view === "setup") return `${l.configFile}.json`;
  if (state.view !== "path") return "";
  if (state.tab === "reference") return `${l.refTitle.toLowerCase()}.md`;
  if (state.mod === "readme") return `${l.readme}.md`;
  if (state.mod === "claude") return `${l.claudeFile}.md`;
  const m = findModule(state.mod);
  return m ? fileName(m) : "";
}
