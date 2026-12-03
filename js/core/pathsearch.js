// Search inside the open path: module titles, the sections of each chapter, exercises and topics.
import { prefs, state, tx } from "./state.js";
import { moduleContent, moduleTitle, modules } from "./path.js";

const MAX_HITS = 40;
const SNIPPET = 110;

/** Lower case without accents, one output character per input code unit, so indexes match the original. */
const fold = (s) =>
  Array.from(s, (ch) =>
    ch.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().padEnd(ch.length).slice(0, ch.length),
  ).join("");

/** Markdown to plain text on one line: no fences, markers, link targets or table bars. */
const plain = (md) =>
  String(md || "")
    .replace(/```[^\n]*\n/g, " ")
    .replace(/```/g, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[`*_>#|]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

let index = null;
let indexKey = "";

/** Searchable pieces of the path, built once per path, variant and interface language. */
function pieces() {
  const all = modules();
  const key = [state.entry?.i, state.content?.variant, prefs.ui, all.length, !!state.content].join("|");
  if (index && key === indexKey) return index;
  const out = [];
  const add = (m, sec, title, text) => {
    const body = plain(text);
    out.push({ m, sec, title, body, find: fold(title + " " + body), foldTitle: fold(title), foldBody: fold(body) });
  };
  for (const m of all) {
    const mc = moduleContent(m);
    if (!mc) {
      add(m, "top", moduleTitle(m), m[prefs.ui][1].join(" · "));
      continue;
    }
    add(m, "top", moduleTitle(m), tx(mc.explain));
    (mc.sections || []).forEach((s, i) => add(m, i, tx(s.t) || moduleTitle(m), tx(s.md)));
    const ex = (mc.exercises || []).map((x) => tx(x.q)).join(" ");
    if (ex) add(m, "ex", moduleTitle(m), ex);
  }
  index = out;
  indexKey = key;
  return out;
}

/** Hits for `query`: every word must appear; matches in the title come first. */
export function searchPath(query) {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length || !state.entry) return [];
  const hits = [];
  for (const p of pieces()) {
    if (!words.every((w) => p.find.includes(w))) continue;
    const inTitle = words.some((w) => p.foldTitle.includes(w));
    hits.push({ ...p, rank: inTitle ? 0 : 1, words });
  }
  return hits.sort((a, b) => a.rank - b.rank).slice(0, MAX_HITS);
}

/** A short piece of the text around the first word found: [before, match, after], or null. */
export function snippet(hit) {
  for (const w of hit.words) {
    const at = hit.foldBody.indexOf(w);
    if (at < 0) continue;
    const start = Math.max(0, at - 40);
    const end = Math.min(hit.body.length, start + SNIPPET);
    return [
      (start > 0 ? "…" : "") + hit.body.slice(start, at),
      hit.body.slice(at, at + w.length),
      hit.body.slice(at + w.length, end) + (end < hit.body.length ? "…" : ""),
    ];
  }
  return null;
}
