// DocFinder entry point: wires user events to actions and draws the first screen.
import { BY_ID } from "./data/catalog.js";
import { $, copyText, toast } from "./lib/dom.js";
import { clearUserData, progress, setProgress, toggleFavorite } from "./core/library.js";
import { commitSetup, goHome, openEntry, openFile, routeFromHash, search } from "./core/navigation.js";
import { applyPrefs, setPref, state, t } from "./core/state.js";
import { render } from "./ui/render.js";
import { closeSuggestions, moveSuggestion, selectedSuggestion, updateSuggestions } from "./views/home.js";
import { closeSettings, openSettings, renderSettings, settingsOpen } from "./views/settings.js";

const shell = $("#shell");
const toggleSidebar = () => shell.classList.toggle("side-open");

/* On phones the sidebar is an off-canvas drawer: while closed it must not be reachable with Tab or by
   screen readers (inert), the menu button reports its state, and focus moves into it and back. */
const narrowScreen = matchMedia("(max-width: 860px)");
let sidebarWasOpen = false;
function syncSidebar() {
  const open = shell.classList.contains("side-open");
  const sidebar = $("#sidebar");
  const toggle = $("#side-toggle");
  sidebar.inert = narrowScreen.matches && !open;
  toggle.setAttribute("aria-expanded", String(open || !narrowScreen.matches));
  if (open && !sidebarWasOpen)
    (sidebar.querySelector('[aria-current="true"]') || sidebar.querySelector("button"))?.focus();
  if (!open && sidebarWasOpen && sidebar.contains(document.activeElement)) toggle.focus();
  sidebarWasOpen = open;
}
new MutationObserver(syncSidebar).observe(shell, { attributes: true, attributeFilter: ["class"] });
narrowScreen.addEventListener("change", syncSidebar);
syncSidebar();

/** Click handlers, keyed by element id or by data-* attribute (camelCase, as in dataset). */
const CLICK_BY_ID = {
  "side-toggle": toggleSidebar,
  "side-backdrop": toggleSidebar,
  "settings-btn": openSettings,
  "search-btn": () => goHome(true),
  "home-btn": () => goHome(),
  "skip-link": () => $("#app").focus(),
};

const CLICK_BY_DATA = {
  home: () => goHome(),
  closeSettings,
  clear: () => {
    state.confirmClear = true;
    renderSettings();
  },
  clearCancel: () => {
    state.confirmClear = false;
    renderSettings();
  },
  clearConfirm: () => {
    clearUserData();
    state.confirmClear = false;
    toast(t().cleared);
    closeSettings();
    render(true);
  },
  open: (id) => openEntry(BY_ID[id]),
  useWeb: () => state.webEntry && openEntry(state.webEntry),
  file: (id) => openFile(id),
  mode: (mode) => {
    state.tab = mode;
    render();
  },
  fav: () => {
    toggleFavorite(state.entry.i);
    render(true);
  },
  toggleDone: (moduleId) => {
    const id = state.entry.i;
    setProgress(id, moduleId, !progress(id)[moduleId]);
    render(true);
  },
  copyPrompt: () => {
    const box = $("#claude-prompt");
    copyText(box.value, box, t());
  },
  copy: (_, el) => {
    const code = el.closest(".code").querySelector("pre:not(.gutter) code");
    copyText(code.textContent, code, t());
  },
};

document.addEventListener("click", (ev) => {
  // A click on the dark area around the settings dialog closes it
  if (ev.target.id === "settings") return closeSettings();
  const el = ev.target.closest("button, a, #side-backdrop");
  if (!el) return;
  if (CLICK_BY_ID[el.id]) return CLICK_BY_ID[el.id]();
  const key = Object.keys(el.dataset).find((k) => k in CLICK_BY_DATA);
  if (key) CLICK_BY_DATA[key](el.dataset[key], el);
});

document.addEventListener("change", (ev) => {
  const el = ev.target;
  if (el.matches("[data-done]") && state.entry) {
    setProgress(state.entry.i, el.dataset.done, el.checked);
    return render(true);
  }
  const pref = { "s-lang": "ui", "s-theme": "theme", "s-size": "size" }[el.name];
  if (!pref) return;
  setPref(pref, el.value);
  applyPrefs();
  if (pref === "ui") render(true);
});

document.addEventListener("input", (ev) => {
  if (ev.target.id === "q") updateSuggestions(ev.target.value);
});

document.addEventListener("submit", (ev) => {
  const form = ev.target;
  if (form.id === "search-form") {
    ev.preventDefault();
    const picked = selectedSuggestion();
    return picked ? openEntry(picked) : search($("#q").value);
  }
  if (form.id === "setup-form") {
    ev.preventDefault();
    commitSetup();
  }
});

document.addEventListener("keydown", (ev) => {
  if (ev.target.id === "q") {
    if (ev.key === "ArrowDown" && moveSuggestion(1)) return ev.preventDefault();
    if (ev.key === "ArrowUp" && moveSuggestion(-1)) return ev.preventDefault();
    if (ev.key === "Escape") return closeSuggestions();
  }
  if (ev.key === "Escape") {
    if (settingsOpen()) return closeSettings();
    if (shell.classList.contains("side-open")) return shell.classList.remove("side-open");
  }
  // "/" or Ctrl+K jumps to the search box from anywhere, except while typing
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName);
  if (!typing && (ev.key === "/" || ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "k"))) {
    ev.preventDefault();
    goHome(true);
  }
});

window.addEventListener("hashchange", routeFromHash);

applyPrefs();
if (!routeFromHash()) render();

// Offline support: only over https (GitHub Pages), never on the local preview server.
if ("serviceWorker" in navigator && location.protocol === "https:") {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
