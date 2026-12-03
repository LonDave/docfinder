// What the user keeps between visits: recent languages, favourites, progress and setup choices.
import { storage } from "../lib/storage.js";

const MAX_RECENT = 8;
/** Keys kept by "clear all data": interface preferences are not personal data. */
const PREFERENCE_KEYS = ["ui", "theme", "size", "sideGroups", "sideClosed"];

export const recent = () => storage.get("recent", []);

export function pushRecent(id) {
  const list = recent().filter((x) => x !== id);
  list.unshift(id);
  storage.set("recent", list.slice(0, MAX_RECENT));
}

export const favorites = () => storage.get("favs", []);
export const isFavorite = (id) => favorites().includes(id);

export function toggleFavorite(id) {
  const list = favorites();
  const i = list.indexOf(id);
  if (i >= 0) list.splice(i, 1);
  else list.unshift(id);
  storage.set("favs", list);
}

/** Completed modules and exercises of one language: {moduleId: 1, "moduleId#exercise": 1}. */
export const progress = (id) => storage.get("progress", {})[id] || {};

export function setProgress(id, key, done) {
  const all = storage.get("progress", {});
  all[id] = all[id] || {};
  if (done) all[id][key] = 1;
  else delete all[id][key];
  storage.set("progress", all);
}

export const savedOptions = (id) => storage.get("opts:" + id, null);
export const saveOptions = (id, opts) => storage.set("opts:" + id, opts);

export const clearUserData = () => storage.clear(PREFERENCE_KEYS);
