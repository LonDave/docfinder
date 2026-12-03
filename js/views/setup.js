// Setup page (config.json): goal, level, version, code variant (JavaScript / TypeScript) and a known language.
import { BY_ID, CATALOG, FULL, PLANNED } from "../data/catalog.js";
import { esc } from "../lib/dom.js";
import { isFavorite } from "../core/library.js";
import { currentFileName } from "../core/path.js";
import { state, t } from "../core/state.js";
import { dot } from "../ui/components.js";

const row = (key, label, desc, control) =>
  `<div class="cfg-row"><div class="k"><code>${key}</code>${esc(label)}<small>${esc(desc)}</small></div><div>${control}</div></div>`;

const radio = (name, value, checked, inner) =>
  `<label><input type="radio" name="${name}" value="${value}" ${checked ? "checked" : ""}>${inner}</label>`;

export function renderSetup(app) {
  const l = t();
  const { entry: e, opts: o, content: c } = state;
  const full = FULL.includes(e.i);
  // A path with variants is based on the language of the chosen variant (JavaScript or TypeScript)
  const base = c?.variants ? BY_ID[c.hl] : e.b ? BY_ID[e.b] : null;
  const versions = c?.versions || [];
  if (versions.length && !versions.includes(o.version)) o.version = versions[0];
  const variants = c?.variants || [];
  if (variants.length && !variants.includes(o.variant)) o.variant = c.variant;

  const purpose = `<div class="choice">${Object.entries(l.purposes)
    .map(([k, [name, desc]]) =>
      radio("purpose", k, o.purpose === k, `<strong>${esc(name)}</strong><span>${esc(desc)}</span>`),
    )
    .join("")}</div>`;
  const level = `<div class="seg">${[1, 2, 3].map((n) => radio("level", n, +o.level === n, esc(l.levels[n]))).join("")}</div>`;
  const version = versions.length
    ? `<select id="version" aria-label="${esc(l.versionQ)}">${versions.map((v) => `<option ${v === o.version ? "selected" : ""}>${esc(v)}</option>`).join("")}</select>`
    : `<input class="text-input" id="version" type="text" aria-label="${esc(l.versionQ)}" placeholder="${esc(l.versionFreePh)}" value="${esc(o.version)}">`;
  const variant = `<div class="seg">${variants.map((v) => radio("variant", v, o.variant === v, esc(l.variants[v] || v))).join("")}</div>`;
  const knownOptions = CATALOG.filter((x) => x.k === "l" && x.i !== e.i)
    .map(
      (x) =>
        `<option value="${x.i}" ${o.known === x.i ? "selected" : ""}>${esc(x.n)}${FULL.includes(x.i) ? " •" : ""}</option>`,
    )
    .join("");
  const known = `<select id="known" aria-label="${esc(l.knownQ)}"><option value="">${esc(l.knownNone)}</option>${knownOptions}</select>`;

  const tags = [
    `<span class="tag ${full ? "accent" : ""}">${esc(full ? l.fullPath : l.guidedPath)}</span>`,
    e.y ? `<span class="tag">${esc(l.since)} ${e.y}</span>` : "",
    c?.x || e.x ? `<span class="tag">${esc(c?.x || e.x)}</span>` : "",
    e.web
      ? ""
      : `<button class="btn btn-ghost btn-sm" type="button" data-fav>${esc(isFavorite(e.i) ? l.favOn : l.fav)}</button>`,
  ].join("");

  app.innerHTML = `<div class="tabbar"><div class="ftab">${dot(e)}${esc(currentFileName())}</div></div>
  <div class="page">
    <div class="sec">
      <div class="eyebrow">// ${esc(l.kinds[e.k] || l.kinds.l)}${base ? " · " + esc(base.n) : ""}</div>
      <h1 class="h1">${esc(e.n)}</h1>
      <div class="tags">${tags}</div>
    </div>
    ${!full && PLANNED.includes(e.i) ? `<div class="note">${esc(l.plannedNote)}</div>` : ""}
    <div class="sec"><h2 class="h2">${esc(l.setupTitle)}</h2><p class="lead">${esc(l.setupLead)}</p></div>
    <form id="setup-form" class="cfg">
      ${row("docfinder.goal", l.purposeQ, l.purposeD, purpose)}
      ${row("docfinder.level", l.levelQ, l.levelD, level)}
      ${row("docfinder.version", l.versionQ, versions.length ? l.versionD : l.versionFreeD, version)}
      ${variants.length > 1 ? row("docfinder.variant", l.variantQ, l.variantD, variant) : ""}
      ${e.k === "l" ? row("docfinder.knownLanguage", l.knownQ, l.knownD, known) : ""}
    </form>
    <div class="row">
      <button class="btn btn-primary" type="submit" form="setup-form">${esc(l.build)} →</button>
      <button class="btn btn-ghost" type="button" data-home>${esc(l.back)}</button>
      ${full && !c && !state.contentError ? `<span class="hint row"><span class="spinner" aria-hidden="true"></span>${esc(l.loading)}</span>` : ""}
    </div>
  </div>`;
}

/** Reads the setup form into state.opts (when the form is on screen). */
export function readSetupForm(form) {
  if (!form) return;
  const o = state.opts;
  o.purpose = form.purpose.value;
  o.level = +form.level.value;
  o.version = form.querySelector("#version").value.trim();
  o.known = form.querySelector("#known")?.value || "";
  if (form.variant) o.variant = form.variant.value;
}
