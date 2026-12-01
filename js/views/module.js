// One module of the path: built-in content (explanation, example, exercises) or a guided list of topics and links.
import { BY_ID } from "../data/catalog.js";
import { esc, host } from "../lib/dom.js";
import { compareVersions } from "../lib/version.js";
import { progress } from "../core/library.js";
import { cachedContent, fileName, modules, moduleContent, moduleTitle, reviewUntil } from "../core/path.js";
import { state, t, tx } from "../core/state.js";
import { codeBlock, highlightLang, linkItem, section, topicList } from "../ui/components.js";

/** Links for modules without built-in content: docs search, Rosetta Code, Learn X, Exercism. */
export function guidedLinks(m, e) {
  const l = t();
  const known = state.opts.known ? BY_ID[state.opts.known] : null;
  const site = host(e.d);
  const query = `${e.n} ${m.q}${site && !e.web ? " site:" + site : ""}`;
  const links = [linkItem(l.findInDocs, `https://duckduckgo.com/?q=${encodeURIComponent(query)}`)];
  if (m.rc && e.rc) {
    links.push(
      linkItem(l.rosettaTask, `https://rosettacode.org/wiki/${m.rc}#${encodeURIComponent(e.rc.replace(/_/g, " "))}`),
    );
  }
  if (m.rc && known)
    links.push(linkItem(`${l.compareOn} ${known.n} (Rosetta Code)`, `https://rosettacode.org/wiki/${m.rc}`));
  if (e.lx && m.id === "setup") links.push(linkItem("Learn X in Y minutes", `https://learnxinyminutes.com/${e.lx}/`));
  if (e.ex) links.push(linkItem("Exercism", `https://exercism.org/tracks/${e.ex}/exercises`));
  return links;
}

/** Previous/next buttons. idx -1 = overview, modules().length = ask_claude page. */
export function pager(idx) {
  const l = t();
  const all = modules();
  const prev = idx <= -1 ? null : idx === 0 ? ["readme", `${l.readme}.md`] : [all[idx - 1].id, fileName(all[idx - 1])];
  const next =
    idx >= all.length
      ? null
      : idx === all.length - 1
        ? ["claude", `${l.claudeFile}.md`]
        : [all[idx + 1].id, fileName(all[idx + 1])];
  const prevBtn = prev
    ? `<button type="button" data-file="${prev[0]}"><small>← ${esc(l.prev)}</small><span>${esc(prev[1])}</span></button>`
    : "<span></span>";
  const nextBtn = next
    ? `<button type="button" class="next" data-file="${next[0]}"><small>${esc(l.next)} →</small><span>${esc(next[1])}</span></button>`
    : "";
  return `<nav class="pager">${prevBtn}${nextBtn}</nav>`;
}

/** Notice when a module needs a newer version than the one chosen. */
function versionNote(mc) {
  const l = t();
  const chosen = state.opts.version;
  if (!mc.since || !chosen) return "";
  const ok = compareVersions(chosen, mc.since) >= 0;
  const detail = mc.sinceNote ? ": " + esc(tx(mc.sinceNote)) : "";
  return `<div class="note ${ok ? "" : "warn"}">${esc(ok ? l.availableFrom : l.notInVersion)} ${esc(mc.since)}${detail}</div>`;
}

/** Exercises suited to the level: beginners skip the hardest, experts skip the easiest. */
function exercisesFor(mc) {
  const level = state.opts.level;
  return (mc.exercises || [])
    .map((x, i) => ({ ...x, i, d: x.d || 1 }))
    .filter((x) => (level === 1 ? x.d <= 2 : level === 3 ? x.d >= 2 : true));
}

function exercisesHTML(m, mc, lang) {
  const l = t();
  const done = progress(state.entry.i);
  const list = exercisesFor(mc);
  if (!list.length) return `<p class="hint">${esc(l.noExercises)}</p>`;
  return `<div class="exs">${list
    .map((x) => {
      const key = `${m.id}#${x.i}`;
      const on = !!done[key];
      return `<div class="ex ${on ? "done" : ""}">
        <div class="ex-top">
          <span class="lvl" title="${x.d}/3"><b>${"●".repeat(x.d)}${"○".repeat(3 - x.d)}</b></span>
          <p>${esc(tx(x.q))}</p>
          <label class="tick"><input type="checkbox" data-done="${esc(key)}" ${on ? "checked" : ""}> ${esc(l.done)}</label>
        </div>
        <details class="sol"><summary>${esc(l.solution)}</summary>${codeBlock(x.sol, lang)}</details>
      </div>`;
    })
    .join("")}</div>`;
}

/** Example code, side by side with the same code in the known language when available. */
function exampleHTML(m, mc, lang) {
  const l = t();
  const known = state.opts.known ? BY_ID[state.opts.known] : null;
  const knownContent = known && cachedContent(known.i);
  const compare = knownContent?.modules[m.id]?.code;
  const label = fileName(m);
  if (compare) {
    const knownLang = highlightLang(knownContent.hl || known.hl);
    return `<div class="compare">${codeBlock(mc.code, lang, label)}${codeBlock(compare, knownLang, `${l.knownCompare} ${known.n}`)}</div>`;
  }
  const rosetta =
    known && m.rc
      ? `<div class="links">${linkItem(`${l.compareOn} ${known.n} (Rosetta Code)`, `https://rosettacode.org/wiki/${m.rc}`)}</div>`
      : "";
  return codeBlock(mc.code, lang, label) + rosetta;
}

function builtInBody(m, mc) {
  const l = t();
  const e = state.entry;
  const lang = highlightLang(mc.hl || state.content?.hl || e.hl || e.i);
  const note = versionNote(mc);
  const example = exampleHTML(m, mc, lang);
  const exercises = exercisesHTML(m, mc, lang);
  const docs = mc.docs?.length
    ? `<div class="links">${mc.docs.map(([label, url]) => linkItem(tx(label), url)).join("")}</div>`
    : "";
  const explain = `<p class="prose">${esc(tx(mc.explain))}</p>`;
  const tip = mc.tip ? `<div class="tip"><b>!</b><span>${esc(tx(mc.tip))}</span></div>` : "";
  const docsSection = docs ? section(l.secDocs, docs) : "";

  switch (state.tab) {
    case "examples":
      return note + section(l.secExample, example) + section(l.secExplain, explain) + docsSection;
    case "exercises":
      return (
        note +
        section(l.secExercises, exercises) +
        `<details class="sol"><summary>${esc(l.secTheory)}</summary><div class="sec" style="margin-top:.6rem">${explain}${tip}${example}</div></details>`
      );
    default:
      return (
        note +
        section(l.secExplain, explain) +
        (tip ? section(l.secTip, tip) : "") +
        section(l.secExample, example) +
        section(l.secExercises, exercises) +
        docsSection
      );
  }
}

function guidedBody(m, e) {
  const l = t();
  return (
    section(l.secTopics, topicList(m)) + section(l.secLinks, `<div class="links">${guidedLinks(m, e).join("")}</div>`)
  );
}

export function modulePage(m) {
  const l = t();
  const e = state.entry;
  const all = modules();
  const idx = all.indexOf(m);
  const isReview = m.lvl <= reviewUntil();
  const done = !!progress(e.i)[m.id];
  const mc = moduleContent(m);
  const head = `<div class="sec">
      <div class="eyebrow">// ${esc(l.moduleOf(idx + 1, all.length))}${isReview ? " · " + esc(l.review) : ""}</div>
      <h1 class="h1">${esc(moduleTitle(m))}</h1>
      <div class="row">
        <button type="button" class="btn btn-sm ${done ? "btn-ok" : "btn-ghost"}" data-toggle-done="${m.id}">${esc(done ? l.markedDone : l.markDone)}</button>
      </div>
    </div>`;
  return head + (mc ? builtInBody(m, mc) : guidedBody(m, e)) + pager(idx);
}
