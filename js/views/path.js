// Path view: mode bar plus the open file (overview, a module, reference or ask_claude).
import { BY_ID, FULL } from "../data/catalog.js";
import { esc } from "../lib/dom.js";
import { markdown } from "../lib/markdown.js";
import { progress } from "../core/library.js";
import {
  currentFileName,
  fileName,
  findModule,
  hasBuiltInContent,
  modules,
  moduleContent,
  moduleTitle,
} from "../core/path.js";
import { prefs, state, t, tx } from "../core/state.js";
import { codeBlock, dot, highlightLang, linkItem, section } from "../ui/components.js";
import { guidedLinks, modulePage, pager } from "./module.js";

/** Main external resources of an entry: docs, tutorial, Learn X, Exercism, roadmap.sh, DevDocs, Rosetta Code. */
function resourcesHTML(e) {
  const r = t().res;
  const items = [
    e.d && [e.web ? r.wiki : r.docs, e.d],
    e.t && [r.tut, e.t],
    e.lx && [r.lx, `https://learnxinyminutes.com/${e.lx}/`],
    e.ex && [r.ex, `https://exercism.org/tracks/${e.ex}`],
    e.rm && [r.rm, `https://roadmap.sh/${e.rm}`],
    e.dd && [r.dd, `https://devdocs.io/${e.dd}/`],
    e.rc && [r.rc, `https://rosettacode.org/wiki/Category:${e.rc}`],
  ].filter(Boolean);
  // The path's own official references (from its guide): same card style, the host as subtitle
  const seen = new Set(items.map(([, url]) => url.replace(/\/$/, "")));
  for (const [title, url] of tx(state.content?.refs) || []) {
    const key = url.replace(/\/$/, "");
    if (seen.has(key)) continue;
    seen.add(key);
    let host = url;
    try {
      host = new URL(url).hostname.replace(/^www\./, "");
    } catch {
      /* keep the full URL */
    }
    items.push([[title, host], url]);
  }
  return `<div class="res-grid">${items
    .map(
      ([[title, desc], url]) =>
        `<a class="res" href="${esc(url)}" target="_blank" rel="noopener"><b>${esc(title)} ↗</b><span>${esc(desc)}</span></a>`,
    )
    .join("")}</div>`;
}

/** The path's own guide (how to study it, conventions, rules), when its chapters bring one. */
function guideHTML() {
  const guide = tx(state.content?.guide);
  if (!guide) return "";
  const lang = highlightLang(state.content.hl);
  const code = (text, fence) => codeBlock(text, highlightLang(fence) || (fence ? "" : lang));
  return section("// " + t().guideTitle.toLowerCase(), `<div class="md">${markdown(guide, code)}</div>`);
}

function readmePage() {
  const l = t();
  const e = state.entry;
  const full = hasBuiltInContent();
  const note = full
    ? ""
    : `<div class="note">${esc(state.contentError && FULL.includes(e.i) ? l.loadFail : l.guidedNote)}</div>`;
  const done = progress(e.i);
  const list = modules()
    .map(
      (m) =>
        `<button type="button" class="link" data-file="${m.id}" style="cursor:pointer;text-align:left"><span class="t"><span class="mono">${done[m.id] ? "✓" : "·"} ${esc(fileName(m))}</span> — ${esc(moduleTitle(m))}</span></button>`,
    )
    .join("");
  return `<div class="sec"><div class="eyebrow">// ${esc(full ? l.fullPath : l.guidedPath)}</div><h1 class="h1">${esc(e.n)}: ${esc(l.readmeTitle.toLowerCase())}</h1></div>
    ${note}
    ${guideHTML()}
    ${section("// " + l.resources.toLowerCase(), resourcesHTML(e))}
    ${section("// " + l.modulesList.toLowerCase(), `<div class="links">${list}</div>`)}
    ${pager(-1)}`;
}

/** Ready-made request for claude.ai with the user's choices. */
export function claudePrompt() {
  const l = t();
  const { entry: e, opts: o } = state;
  const known = o.known ? BY_ID[o.known]?.n : "";
  const list = modules().map(moduleTitle).join(", ");
  const purpose = l.purposes[o.purpose][0].toLowerCase();
  const level = l.levels[o.level].toLowerCase();
  if (prefs.ui === "it") {
    return `Sei un tutor di programmazione. Crea un percorso di studio organizzato su ${e.n}${o.version ? " (versione " + o.version + ")" : ""}.
Il mio livello: ${level}. Obiettivo principale: ${purpose}.${known ? `\nConosco già ${known}: confronta ogni concetto con il suo equivalente in ${known}.` : ""}
Dividi il percorso in moduli: ${list}.
Per ogni modulo scrivi: una spiegazione breve, un esempio di codice commentato, 2 esercizi graduati con soluzione nascosta in fondo, e i link alle sezioni specifiche della documentazione ufficiale.
Rispondi in italiano.`;
  }
  return `You are a programming tutor. Build an organized learning path for ${e.n}${o.version ? " (version " + o.version + ")" : ""}.
My level: ${level}. Main goal: ${purpose}.${known ? `\nI already know ${known}: compare each concept with its ${known} equivalent.` : ""}
Split the path into modules: ${list}.
For each module write: a short explanation, a commented code example, 2 graded exercises with solutions at the end, and links to the specific sections of the official documentation.`;
}

function claudePage() {
  const l = t();
  const prompt = claudePrompt();
  return `<div class="sec"><div class="eyebrow">// ${esc(l.claudeFile)}.md</div><h1 class="h1">${esc(l.claudeTitle)}</h1><p class="lead">${esc(l.claudeLead)}</p></div>
    <textarea id="claude-prompt" rows="9" readonly aria-label="${esc(l.claudeTitle)}" style="width:100%;font:.85rem/1.6 var(--font-mono);background:var(--code-bg)">${esc(prompt)}</textarea>
    <div class="row">
      <a class="btn btn-primary" href="https://claude.ai/new?q=${encodeURIComponent(prompt)}" target="_blank" rel="noopener">${esc(l.claudeOpen)} ↗</a>
      <button class="btn btn-ghost" type="button" data-copy-prompt>${esc(l.claudeCopy)}</button>
    </div>
    ${pager(modules().length)}`;
}

function referencePage() {
  const l = t();
  const e = state.entry;
  const parts = modules()
    .map((m, i) => {
      const mc = moduleContent(m);
      const links = mc?.docs?.length
        ? mc.docs.map(([label, url]) => linkItem(tx(label), url)).join("")
        : guidedLinks(m, e).join("");
      const n = String(i + 1).padStart(2, "0");
      return `<section class="sec" id="ref-${m.id}"><h2 class="h2"><span class="mono" style="color:var(--faint)">${n}</span> ${esc(moduleTitle(m))}</h2><div class="links">${links}</div></section>`;
    })
    .join("");
  return `<div class="sec"><div class="eyebrow">// ${esc(e.n)}</div><h1 class="h1">${esc(l.refTitle)}</h1><p class="lead">${esc(l.refLead)}</p></div>
    ${section("// " + l.resources.toLowerCase(), resourcesHTML(e))}${parts}`;
}

export function renderPath(app) {
  const l = t();
  const modes = Object.keys(l.modes)
    .map(
      (k) =>
        `<button type="button" class="mode" data-mode="${k}" aria-pressed="${state.tab === k}">${esc(l.modes[k])}</button>`,
    )
    .join("");
  let body;
  if (state.tab === "reference") body = referencePage();
  else if (state.mod === "readme") body = readmePage();
  else if (state.mod === "claude") body = claudePage();
  else body = modulePage(findModule(state.mod) || modules()[0]);
  app.innerHTML = `<div class="tabbar"><div class="ftab">${dot(state.entry)}${esc(currentFileName())}</div><div class="modes" role="group">${modes}</div></div><div class="page">${body}</div>`;
}
