// Home page: search box with suggestions, main languages, runtimes, frameworks and libraries.
import { CATALOG, FULL, KINDS, PLANNED } from "../data/catalog.js";
import { $, esc } from "../lib/dom.js";
import { compact, lookup, startingWith } from "../lib/search.js";
import { state, t } from "../core/state.js";
import { dot, langCard } from "../ui/components.js";

const MAX_SUGGESTIONS = 7;
const suggestions = { items: [], active: -1 };

export function renderHome(app) {
  const l = t();
  // Main languages only (the sidebar lists them all); then every runtime, framework and library
  const main = CATALOG.filter((e) => e.k === "l" && (FULL.includes(e.i) || PLANNED.includes(e.i)));
  const kindSection = (k) => {
    const items = CATALOG.filter((e) => e.k === k).sort((a, b) => FULL.includes(b.i) - FULL.includes(a.i));
    return `<section class="sec">
      <h2 class="sec-label">// ${esc(l.groups[k].toLowerCase())}</h2>
      <div class="lang-grid">${items.map(langCard).join("")}</div>
    </section>`;
  };
  suggestions.items = [];
  suggestions.active = -1;

  app.innerHTML = `<div class="page welcome">
    <div class="sec">
      <div class="eyebrow">// DocFinder</div>
      <h1 class="h1">${esc(l.welcomeTitle)}</h1>
      <p class="lead">${esc(l.welcomeLead)}</p>
    </div>
    <div class="palette">
      <form class="palette-box" id="search-form" role="search">
        <span class="prompt" aria-hidden="true">›</span>
        <input id="q" type="text" autocomplete="off" spellcheck="false" placeholder="${esc(l.placeholder)}" value="${esc(state.query)}"
          aria-label="${esc(l.searchLabel)}" aria-controls="sugg" aria-autocomplete="list">
        <button class="btn btn-primary btn-sm" type="submit">${esc(l.go)} ↵</button>
      </form>
      <ul class="sugg" id="sugg" role="listbox" hidden></ul>
    </div>
    <ol class="steps">
      <li><b>${esc(l.how[0])}</b>${esc(l.how[1])}</li>
      <li><b>${esc(l.how[2])}</b>${esc(l.how[3])}</li>
      <li><b>${esc(l.how[4])}</b>${esc(l.how[5])}</li>
    </ol>
    <section class="sec">
      <h2 class="sec-label">// ${esc(l.popular.toLowerCase())}</h2>
      <div class="lang-grid">${main.map(langCard).join("")}</div>
      <p class="hint" style="margin:0">${esc(l.fullHint)}</p>
    </section>
    ${KINDS.filter((k) => k !== "l")
      .map(kindSection)
      .join("")}
  </div>`;

  if (matchMedia("(min-width: 700px)").matches) $("#q").focus();
}

function paintSuggestions() {
  const l = t();
  const box = $("#sugg");
  if (!box) return;
  box.hidden = !suggestions.items.length;
  box.innerHTML = suggestions.items
    .map((e, i) => {
      const kind = (l.kinds[e.k] || l.kinds.l) + (FULL.includes(e.i) ? ` · ${l.fullShort}` : "");
      return `<li><button type="button" role="option" data-open="${esc(e.i)}" aria-selected="${i === suggestions.active}">${dot(e)}<span>${esc(e.n)}</span><span class="kind">${esc(kind)}</span></button></li>`;
    })
    .join("");
}

/** Updates the suggestion list while the user types. */
export function updateSuggestions(query) {
  suggestions.active = -1;
  if (!compact(query)) {
    suggestions.items = [];
  } else {
    const r = lookup(query);
    const items = [...(r.match ? [r.match] : []), ...startingWith(query), ...r.sugg];
    suggestions.items = [...new Set(items)].slice(0, MAX_SUGGESTIONS);
  }
  paintSuggestions();
}

/** Moves the keyboard selection up (-1) or down (+1). Returns false when there is nothing to move. */
export function moveSuggestion(delta) {
  const n = suggestions.items.length;
  if (!n) return false;
  suggestions.active = (suggestions.active + delta + n) % n;
  paintSuggestions();
  return true;
}

export function closeSuggestions() {
  suggestions.items = [];
  paintSuggestions();
}

/** Entry highlighted with the keyboard, if any. */
export const selectedSuggestion = () => suggestions.items[suggestions.active] || null;
