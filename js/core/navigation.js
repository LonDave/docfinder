// User actions that change the view: search, open a language, confirm the setup, open a file.
import { BY_ID, FULL } from "../data/catalog.js";
import { $ } from "../lib/dom.js";
import { lookup } from "../lib/search.js";
import { findOnWikipedia } from "../lib/wikipedia.js";
import { render } from "../ui/render.js";
import { showWebResult } from "../views/not-found.js";
import { readSetupForm } from "../views/setup.js";
import { pushRecent, savedOptions, saveOptions } from "./library.js";
import { cachedContent, loadContent, modules, reviewUntil, withVariant } from "./path.js";
import { state } from "./state.js";

const DEFAULT_OPTIONS = { purpose: "study", level: 1, version: "", known: "", variant: "" };
const closeSidebar = () => $("#shell").classList.remove("side-open");

export function goHome(focusSearch = false) {
  state.view = "home";
  closeSidebar();
  history.replaceState(null, "", location.pathname + location.search);
  render();
  if (focusSearch) $("#q")?.focus();
}

/** Opens a catalog (or Wikipedia) entry on its setup page and loads its content in the background. */
export async function openEntry(e) {
  if (state.entry !== e) state.sideQuery = "";
  Object.assign(state, { entry: e, content: null, contentError: false, mod: null, view: "setup" });
  state.opts = { ...DEFAULT_OPTIONS, ...(e.web ? null : savedOptions(e.i)) };
  // The version always starts from the latest one the path documents (the setup page picks it)
  state.opts.version = "";
  closeSidebar();
  if (!e.web) {
    pushRecent(e.i);
    if (location.hash.slice(1) !== e.i) history.replaceState(null, "", "#" + e.i);
  }
  render();
  if (!FULL.includes(e.i)) return;
  try {
    state.content = withVariant(await loadContent(e.i), state.opts.variant);
  } catch {
    state.contentError = true;
  }
  if (state.entry === e && state.view !== "home") render(true);
}

/** Searches the catalog; names it doesn't know go to the not-found page and Wikipedia. */
export async function search(text) {
  state.query = text.trim();
  if (!state.query) return;
  const r = lookup(state.query);
  if (r.match) return openEntry(r.match);
  Object.assign(state, { view: "notfound", sugg: r.sugg, webEntry: null });
  render();
  const query = state.query;
  try {
    const entry = await findOnWikipedia(query);
    if (state.query !== query) return;
    state.webEntry = entry;
    showWebResult(entry ? "found" : "none", entry);
  } catch {
    showWebResult("blocked");
  }
}

/** Saves the setup choices and opens the path, on `target` or on the first module not marked as review. */
export function commitSetup(target = null) {
  const e = state.entry;
  readSetupForm($("#setup-form"));
  if (!e.web) saveOptions(e.i, state.opts);
  if (cachedContent(e.i)) state.content = withVariant(cachedContent(e.i), state.opts.variant);
  state.tab = state.opts.purpose;
  if (target && state.tab === "reference") state.tab = "study";
  const review = reviewUntil();
  state.mod = target || (modules().find((m) => m.lvl > review) || modules()[0]).id;
  state.view = "path";
  render();
  // Side-by-side examples need the content of the language the user already knows
  const known = state.opts.known;
  if (known && FULL.includes(known)) {
    loadContent(known)
      .then(() => state.view === "path" && render(true))
      .catch(() => {});
  }
}

/** Switches a path between its JavaScript and TypeScript variants: same module, same progress. */
export function setVariant(name) {
  const e = state.entry;
  const raw = e && cachedContent(e.i);
  if (!raw?.v?.[name]) return;
  state.opts.variant = name;
  saveOptions(e.i, state.opts);
  state.content = withVariant(raw, name);
  render(true);
}

/** Opens a file from the explorer: config, readme, claude or a module id. */
export function openFile(id) {
  closeSidebar();
  if (id === "config") {
    state.view = "setup";
    return render();
  }
  if (state.view === "setup") return commitSetup(id);
  if (state.tab === "reference" && !["readme", "claude"].includes(id)) {
    document.getElementById("ref-" + id)?.scrollIntoView({ block: "start" });
    return;
  }
  if (state.tab === "reference") state.tab = "study";
  state.mod = id;
  render();
}

/** Opens a search result of the sidebar: the module, then the section (a number), the exercises or the top. */
export function openHit(value) {
  const [id, sec] = value.split("|");
  if (state.view === "setup") commitSetup(id);
  closeSidebar();
  state.tab = sec === "ex" ? "exercises" : "study";
  state.mod = id;
  render();
  const app = $("#app");
  const target = /^\d+$/.test(sec)
    ? app.querySelectorAll(".md-sec")[Number(sec)]
    : sec === "ex"
      ? app.querySelector(".exs")
      : null;
  if (!target) return;
  // "instant": a smooth scroll through a long chapter would end after the highlight has faded
  target.scrollIntoView({ block: "start", behavior: "instant" });
  target.classList.remove("hit-flash");
  void target.offsetWidth; // restarts the animation when the same result is opened twice
  target.classList.add("hit-flash");
}

/** Opens the language named in the URL hash (#python), if any. Returns whether it did. */
export function routeFromHash() {
  const id = decodeURIComponent(location.hash.slice(1));
  const e = BY_ID[id];
  if (!e) return false;
  if (!state.entry || state.entry.i !== id || state.view === "home") openEntry(e);
  return true;
}
