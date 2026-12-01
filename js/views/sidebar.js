// Explorer sidebar: favourites and recents on the home page, the path's files inside a language.
import { BY_ID, CATALOG, FULL, PLANNED } from "../data/catalog.js";
import { esc } from "../lib/dom.js";
import { favorites, progress, recent } from "../core/library.js";
import { fileName, modules, reviewUntil } from "../core/path.js";
import { state, t } from "../core/state.js";
import { dot, explorerItem } from "../ui/components.js";

function homeSidebar() {
  const l = t();
  const entries = (ids) => ids.map((id) => BY_ID[id]).filter(Boolean);
  const list = (arr, empty) =>
    arr.length
      ? arr
          .map((x) =>
            explorerItem(`data-open="${esc(x.i)}"`, x.n, { icon: dot(x), meta: FULL.includes(x.i) ? "●" : "" }),
          )
          .join("")
      : `<div class="ex-empty">${esc(empty)}</div>`;
  // Languages only: React, Angular, Node.js and Express are listed under frameworks
  const main = CATALOG.filter((x) => x.k === "l" && (FULL.includes(x.i) || PLANNED.includes(x.i)));
  const frameworks = CATALOG.filter((x) => x.k === "f").slice(0, 12);
  return `<div class="ex-head">${esc(l.favs)}</div>${list(entries(favorites()), l.noFavs)}
    <div class="ex-head">${esc(l.recent)}</div>${list(entries(recent()), l.noRecent)}
    <div class="ex-sep"></div>
    <div class="ex-head">${esc(l.popular)}</div>${list(main, "")}
    <div class="ex-head">${esc(l.fwTitle)}</div>${list(frameworks, "")}`;
}

function pathSidebar() {
  const l = t();
  const e = state.entry;
  const all = modules();
  const done = progress(e.i);
  const count = all.filter((m) => done[m.id]).length;
  const current = state.view !== "path" ? "config" : state.tab === "reference" ? "ref" : state.mod;
  const review = state.opts ? reviewUntil() : 0;
  const files = all
    .map((m) => {
      const isReview = m.lvl <= review;
      return explorerItem(`data-file="${m.id}"`, fileName(m), {
        current: current === m.id,
        check: !!done[m.id],
        meta: isReview ? l.review : "",
        cls: isReview ? "review" : "",
      });
    })
    .join("");
  return `<div class="ex-head">${esc(l.explorer)}<button class="btn btn-ghost btn-sm" type="button" data-home>${esc(l.back)}</button></div>
    <div class="ex-folder">${dot(e)}${esc(e.i)}/</div>
    <div class="ex-progress" title="${count}/${all.length}"><i style="width:${Math.round((count / all.length) * 100)}%"></i></div>
    ${explorerItem(`data-file="config"`, `${l.configFile}.json`, { current: current === "config" })}
    ${explorerItem(`data-file="readme"`, `${l.readme}.md`, { current: current === "readme" })}
    ${files}
    ${explorerItem(`data-file="claude"`, `${l.claudeFile}.md`, { current: current === "claude" })}`;
}

export function renderSidebar(el) {
  const inside = state.entry && (state.view === "setup" || state.view === "path");
  el.innerHTML = inside ? pathSidebar() : homeSidebar();
}
