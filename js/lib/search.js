// Recognises a language name even when abbreviated or misspelled.
import { CATALOG, BY_ID } from "../data/catalog.js";

/** Lower case, no symbols except + and # (so "C++" and "C#" stay distinct). */
export const compact = (s) =>
  String(s)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9+#]/g, "");

/** Levenshtein edit distance between two strings. */
export function editDistance(a, b) {
  if (a === b) return 0;
  const m = a.length;
  const n = b.length;
  if (!m) return n;
  if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[n];
}

/** Every searchable name (display name, id, aliases) with its catalog entry. */
const KEYS = CATALOG.flatMap((e) =>
  [e.n, e.i, ...(e.a ? e.a.split("|") : [])].filter(Boolean).map((name) => ({ key: compact(name), e })),
);

/** Entries whose names start with the query. */
export const startingWith = (query) => {
  const c = compact(query);
  return [...new Set(KEYS.filter((k) => k.key.startsWith(c)).map((k) => k.e))];
};

/**
 * Finds the catalog entry for a query.
 * @returns {{match: object|null, sugg: object[], fuzzy?: boolean}} the entry, or close suggestions
 */
export function lookup(query) {
  const c = compact(query);
  if (!c) return { match: null, sugg: [] };
  const exact = KEYS.find((k) => k.key === c);
  if (exact) return { match: exact.e, sugg: [] };

  const scored = new Map();
  for (const k of KEYS) {
    let d = editDistance(c, k.key);
    if (k.key.startsWith(c) && c.length >= 2) d = Math.min(d, 0.5);
    const prev = scored.get(k.e.i);
    if (prev == null || d < prev) scored.set(k.e.i, d);
  }
  const ranked = [...scored.entries()].sort((a, b) => a[1] - b[1]);
  const tolerance = Math.max(1, Math.floor(c.length / 4));
  const [best, second] = ranked;
  if (best && best[1] <= tolerance && (!second || second[1] > best[1])) {
    return { match: BY_ID[best[0]], sugg: [], fuzzy: true };
  }
  const sugg = ranked
    .filter((r) => r[1] <= tolerance + 1)
    .slice(0, 5)
    .map((r) => BY_ID[r[0]]);
  return { match: null, sugg };
}
