// localStorage wrapper: every key gets the "df:" prefix, values are stored as JSON.
// Failures (private mode, full storage) are ignored: the app keeps working without saving.

const PREFIX = "df:";

export const storage = {
  get(key, fallback) {
    try {
      const value = localStorage.getItem(PREFIX + key);
      return value == null ? fallback : JSON.parse(value);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      /* storage unavailable */
    }
  },
  /** Removes every DocFinder key except the ones listed. */
  clear(keep = []) {
    try {
      Object.keys(localStorage)
        .filter((k) => k.startsWith(PREFIX) && !keep.includes(k.slice(PREFIX.length)))
        .forEach((k) => localStorage.removeItem(k));
    } catch {
      /* storage unavailable */
    }
  },
};
