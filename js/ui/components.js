// Reusable HTML fragments. Every value from data goes through esc().
import { FULL } from "../data/catalog.js";
import { colorOf } from "../data/colors.js";
import { esc, host } from "../lib/dom.js";
import { inline } from "../lib/markdown.js";
import { prefs, t } from "../core/state.js";

/** Coloured dot that identifies a language. */
export const dot = (e) => `<i class="dot" style="background:${colorOf(e)}"></i>`;

/** highlight.js language id if the library knows it, else "" (plain text). */
export const highlightLang = (id) => (id && window.hljs?.getLanguage(id) ? id : "");

/** Labelled section of a page, e.g. "// example". */
export const section = (label, inner) =>
  `<section class="sec"><div class="sec-label">${esc(label)}</div>${inner}</section>`;

/** External link row with the site name on the right. */
export const linkItem = (label, url) =>
  `<a class="link" href="${esc(url)}" target="_blank" rel="noopener"><span class="t">${esc(label)}</span><span class="h">${esc(host(url))}</span></a>`;

/** Code block with line numbers and a copy button. */
export function codeBlock(code, lang, label = "") {
  const text = String(code).replace(/\n$/, "");
  const gutter = Array.from({ length: text.split("\n").length }, (_, i) => i + 1).join("\n");
  const cls = lang ? ` class="language-${esc(lang)}"` : "";
  return `<div class="code">
    <div class="code-head"><span>${esc(label)}</span><span class="spacer"></span><button type="button" class="copy" data-copy>${esc(t().copy)}</button></div>
    <div class="code-body"><pre class="gutter" aria-hidden="true">${gutter}</pre><pre><code${cls}>${esc(text)}</code></pre></div>
  </div>`;
}

/** Card that opens a language from the home page. */
export function langCard(e) {
  const badge = FULL.includes(e.i)
    ? `<span class="full" title="${esc(t().fullHint)}">${esc(t().fullShort)}</span>`
    : e.x
      ? `<span class="x">${esc(e.x)}</span>`
      : "";
  return `<button type="button" class="lang-card" data-open="${esc(e.i)}">${dot(e)}<span class="n">${esc(e.n)}</span>${badge}</button>`;
}

/** Row of the explorer sidebar. */
export function explorerItem(attrs, label, { current = false, check, meta, cls = "", icon = "" } = {}) {
  const tick = check === undefined ? "" : `<span class="check ${check ? "on" : ""}" aria-hidden="true">✓</span>`;
  const state = check ? `<span class="sr-only"> (${esc(t().done)})</span>` : "";
  return `<button type="button" class="ex-item ${cls}" ${attrs} title="${esc(label)}" aria-current="${current}">${tick}${icon}<span class="name">${esc(label)}</span>${state}${meta ? `<span class="meta">${esc(meta)}</span>` : ""}</button>`;
}

/** Bulleted list of a module's topics. */
export const topicList = (m) =>
  `<ul class="topics">${m[prefs.ui][1].map((topic) => `<li>${inline(topic)}</li>`).join("")}</ul>`;
