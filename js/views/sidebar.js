// Explorer sidebar: on the home page, groups that open and close (favourites, recents, languages, runtimes,
// frameworks, libraries); inside a path, the path's files.
import { BY_ID, CATALOG, FULL, KINDS, PLANNED } from "../data/catalog.js";
import { esc } from "../lib/dom.js";
import { storage } from "../lib/storage.js";
import { favorites, progress, recent } from "../core/library.js";
import { fileName, modules, reviewUntil } from "../core/path.js";
import { searchPath, snippet } from "../core/pathsearch.js";
import { state, t } from "../core/state.js";
import { dot, explorerItem } from "../ui/components.js";

/** Closed groups of the home sidebar, remembered between visits: { groupId: true }. */
export const closedGroups = () => storage.get("sideGroups", {});

/** Opens or closes one group in place (no re-render, so focus stays on its header button). */
export function toggleGroup(button) {
  const id = button.dataset.group;
  const closed = { ...closedGroups() };
  const open = button.getAttribute("aria-expanded") !== "true";
  if (open) delete closed[id];
  else closed[id] = true;
  storage.set("sideGroups", closed);
  button.setAttribute("aria-expanded", String(open));
  document.getElementById("grp-" + id).hidden = !open;
}

/** Catalog entries of one kind: complete paths first, then planned ones, then the rest (catalog order). */
function byKind(kind) {
  const rank = (x) => (FULL.includes(x.i) ? 0 : PLANNED.includes(x.i) ? 1 : 2);
  return CATALOG.filter((x) => x.k === kind).sort((a, b) => rank(a) - rank(b));
}

function homeSidebar() {
  const l = t();
  const closed = closedGroups();
  const entries = (ids) => ids.map((id) => BY_ID[id]).filter(Boolean);
  const list = (arr, empty) =>
    arr.length
      ? arr
          .map((x) =>
            explorerItem(`data-open="${esc(x.i)}"`, x.n, { icon: dot(x), meta: FULL.includes(x.i) ? "●" : "" }),
          )
          .join("")
      : `<div class="ex-empty">${esc(empty)}</div>`;
  const group = (id, title, arr, empty = "") => {
    const open = !closed[id];
    return `<div class="ex-group">
      <h2 class="ex-gh"><button type="button" class="ex-head ex-toggle" data-group="${id}" aria-expanded="${open}" aria-controls="grp-${id}">
        <span class="chev" aria-hidden="true"></span><span class="gt">${esc(title)}</span> <span class="count">${arr.length}</span>
      </button></h2>
      <div class="ex-list" id="grp-${id}" ${open ? "" : "hidden"}>${list(arr, empty)}</div>
    </div>`;
  };
  return [
    group("favs", l.favs, entries(favorites()), l.noFavs),
    group("recent", l.recent, entries(recent()), l.noRecent),
    ...KINDS.map((k) => group(k, l.groups[k], byKind(k))),
  ].join("");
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
  const q = state.sideQuery || "";
  return `<div class="ex-head">${esc(l.explorer)}</div>
    <div class="ex-search" role="search">
      <input type="search" id="side-q" value="${esc(q)}" placeholder="${esc(l.searchIn(e.n))}" aria-label="${esc(l.searchIn(e.n))}" aria-controls="ex-hits" autocomplete="off" spellcheck="false" />
    </div>
    <div class="ex-folder">${dot(e)}${esc(e.i)}/</div>
    <div class="ex-progress" title="${count}/${all.length}"><i style="width:${Math.round((count / all.length) * 100)}%"></i></div>
    <div id="ex-files" ${q.trim() ? "hidden" : ""}>
      ${explorerItem(`data-file="config"`, `${l.configFile}.json`, { current: current === "config" })}
      ${explorerItem(`data-file="readme"`, `${l.readme}.md`, { current: current === "readme" })}
      ${files}
      ${explorerItem(`data-file="claude"`, `${l.claudeFile}.md`, { current: current === "claude" })}
    </div>
    <div id="ex-hits" class="ex-hits" aria-live="polite" ${q.trim() ? "" : "hidden"}>${q.trim() ? hitsHTML(q) : ""}</div>`;
}

/** Results of a search inside the path: file, section and the text around the first match. */
function hitsHTML(query) {
  const l = t();
  const hits = searchPath(query);
  if (!hits.length) return `<div class="ex-empty">${esc(l.noHits)}</div>`;
  const where = (h) => (h.sec === "ex" ? l.secExercises : h.title);
  return (
    `<div class="ex-count">${esc(l.hitsCount(hits.length))}</div>` +
    hits
      .map((h) => {
        const s = snippet(h);
        const text = s ? `${esc(s[0])}<mark>${esc(s[1])}</mark>${esc(s[2])}` : "";
        return `<button type="button" class="ex-hit" data-hit="${esc(h.m.id)}|${h.sec}">
          <span class="hit-file">${esc(fileName(h.m))}</span>
          <span class="hit-title">${esc(where(h))}</span>${text ? `<span class="hit-text">${text}</span>` : ""}
        </button>`;
      })
      .join("")
  );
}

/** Updates the results while typing, without redrawing the sidebar (the field keeps focus and caret). */
export function updatePathSearch(query) {
  state.sideQuery = query;
  const files = document.getElementById("ex-files");
  const box = document.getElementById("ex-hits");
  if (!files || !box) return;
  const active = !!query.trim();
  files.hidden = active;
  box.hidden = !active;
  box.innerHTML = active ? hitsHTML(query) : "";
}

export function renderSidebar(el) {
  const inside = state.entry && (state.view === "setup" || state.view === "path");
  el.innerHTML = inside ? pathSidebar() : homeSidebar();
}
