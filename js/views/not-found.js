// Page shown when a name is not in the catalog: suggestions plus the Wikipedia result.
import { $, esc } from "../lib/dom.js";
import { state, t } from "../core/state.js";
import { langCard } from "../ui/components.js";

export function renderNotFound(app) {
  const l = t();
  const sugg = state.sugg?.length
    ? `<section class="sec"><div class="sec-label">// ${esc(l.didYouMean)}</div><div class="lang-grid">${state.sugg.map(langCard).join("")}</div></section>`
    : "";
  app.innerHTML = `<div class="page">
    <div class="sec"><div class="eyebrow">// ${esc(l.notFoundTitle)}</div><h1 class="h1">“${esc(state.query)}”</h1></div>
    ${sugg}
    <div class="note" id="web"><span class="row"><span class="spinner" aria-hidden="true"></span>${esc(l.notFoundLead)} ${esc(l.webSearching)}</span></div>
    <div class="row"><button class="btn btn-ghost" type="button" data-home>${esc(l.back)}</button></div>
  </div>`;
}

/**
 * Shows the outcome of the Wikipedia search.
 * @param {"found"|"none"|"blocked"} outcome
 */
export function showWebResult(outcome, entry) {
  const box = $("#web");
  if (!box || state.view !== "notfound") return;
  const l = t();
  if (outcome === "blocked") box.textContent = l.webBlocked;
  else if (outcome === "none") box.textContent = l.webNone;
  else {
    box.innerHTML = `<div class="sec">
      <span>${esc(l.webFound)} <b>${esc(entry.n)}</b></span>
      <span class="hint">${esc(entry.snippet)}…</span>
      <div class="row">
        <button class="btn btn-primary btn-sm" type="button" data-use-web>${esc(l.useIt)}</button>
        <a class="btn btn-ghost btn-sm" href="${esc(entry.wiki)}" target="_blank" rel="noopener">Wikipedia ↗</a>
      </div>
    </div>`;
  }
}
