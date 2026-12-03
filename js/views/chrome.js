// Title bar (breadcrumbs, labels) and status bar.
import { BY_ID, CATALOG } from "../data/catalog.js";
import { $, esc } from "../lib/dom.js";
import { progress } from "../core/library.js";
import { currentFileName, modules } from "../core/path.js";
import { prefs, state, t } from "../core/state.js";
import { dot } from "../ui/components.js";

export function renderChrome() {
  const l = t();
  const e = state.entry;
  const inside = e && (state.view === "setup" || state.view === "path");

  $("#crumbs").innerHTML = inside
    ? `<span class="sep">/</span><span>${esc(e.i)}</span><span class="sep">/</span><span>${esc(currentFileName())}</span>`
    : "";
  // A title per path: tabs, history and bookmarks tell paths apart
  document.title = inside ? `${e.n} — DocFinder` : "DocFinder";
  $("#search-label").textContent = l.searchLabel;
  $("#search-btn").setAttribute("aria-label", l.searchLabel); // the visible label is hidden on phones
  $("#skip-link").textContent = l.skipToContent;
  const settingsBtn = $("#settings-btn");
  settingsBtn.setAttribute("aria-label", l.settings);
  settingsBtn.title = l.settings;

  const lang = `<span class="spacer"></span><span class="item">${prefs.ui.toUpperCase()}</span>`;
  const status = $("#status");
  if (!inside) {
    status.innerHTML = `<span class="item">{ } DocFinder</span><span class="item wide">${esc(l.stCatalog(CATALOG.length))}</span>${lang}`;
    return;
  }
  const o = state.opts;
  const all = modules();
  const done = progress(e.i);
  const count = all.filter((m) => done[m.id]).length;
  const known = o.known ? BY_ID[o.known] : null;
  // Variant of the code (JavaScript / TypeScript): a button that switches to the other one
  const c = state.content;
  const other = c?.variants?.find((v) => v !== c.variant);
  const variant = other
    ? `<button class="item st-btn" type="button" data-variant="${esc(other)}" title="${esc(l.switchVariant(l.variants[other]))}" aria-label="${esc(l.variantQ)}: ${esc(l.variants[c.variant])}. ${esc(l.switchVariant(l.variants[other]))}">${esc(c.variant.toUpperCase())} ⇄</button>`
    : "";
  status.innerHTML = [
    `<span class="item">${dot(e)}${esc(e.n)}</span>`,
    `<span class="item narrow">${esc(l.levels[o.level])}</span>`,
    o.version ? `<span class="item wide">v${esc(o.version)}</span>` : "",
    variant,
    known ? `<span class="item wide">⇄ ${esc(known.n)}</span>` : "",
    `<span class="item">✓ ${count}/${all.length} ${esc(l.stDone)}</span>`,
    lang,
  ].join("");
}
