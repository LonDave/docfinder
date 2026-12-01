// Version comparison for notices like "available from version 3.10".

/** Negative if a < b, 0 if equal, positive if a > b. Ignores letters ("v18", "3.12 LTS"). */
export function compareVersions(a, b) {
  const parse = (v) =>
    String(v)
      .replace(/[^0-9.]/g, "")
      .split(".")
      .map(Number);
  const pa = parse(a);
  const pb = parse(b);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d) return d;
  }
  return 0;
}
