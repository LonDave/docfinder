// Fallback for names outside the catalog: asks Wikipedia whether they are a language or a framework.
import { compact } from "./search.js";

const API = "https://en.wikipedia.org/w/api.php?action=query&list=search&format=json&origin=*&srlimit=5&srsearch=";
const TIMEOUT_MS = 7000;
/** Plain text of a Wikipedia snippet: removes the highlight tags and decodes entities like &#039;. */
const stripTags = (s) => new DOMParser().parseFromString(s, "text/html").body.textContent;

/**
 * Searches Wikipedia for a programming language or framework called `query`.
 * @returns {Promise<object|null>} a catalog-like entry ({web: true}), or null when nothing matches
 * @throws when Wikipedia cannot be reached
 */
export async function findOnWikipedia(query) {
  const wanted = compact(query);
  const isMatch = (s) =>
    compact(s.title.replace(/\(.*?\)/g, "")) === wanted &&
    /programming language|scripting language|query language|framework|library/.test(stripTags(s.snippet).toLowerCase());

  let hit = null;
  for (const terms of [`${query} programming language`, `${query} software framework library`]) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(API + encodeURIComponent(terms), { signal: ctl.signal });
      hit = ((await res.json()).query?.search || []).find(isMatch);
    } finally {
      clearTimeout(timer);
    }
    if (hit) break;
  }
  if (!hit) return null;

  const snippet = stripTags(hit.snippet);
  const lower = snippet.toLowerCase();
  const title = hit.title.replace(/\s*\((programming language|software|framework)\)\s*/i, "");
  const url = "https://en.wikipedia.org/wiki/" + encodeURIComponent(hit.title.replace(/ /g, "_"));
  return {
    i: "web-" + compact(title).replace(/[^a-z0-9]/g, ""),
    n: title,
    k: /programming language/.test(lower)
      ? "l"
      : /\bruntime\b/.test(lower)
        ? "rt"
        : /\blibrary\b/.test(lower)
          ? "lib"
          : /framework/.test(lower)
            ? "f"
            : "l",
    d: url,
    wiki: url,
    web: true,
    snippet,
  };
}
