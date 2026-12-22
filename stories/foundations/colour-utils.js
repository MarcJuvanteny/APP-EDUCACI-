// Colour maths shared by the audit and proposal pages.

export const norm = (h) => {
  const u = h.toUpperCase();
  return u.length === 4 ? '#' + u[1] + u[1] + u[2] + u[2] + u[3] + u[3] : u;
};
export const rgb = (hex) => [1, 3, 5].map((i) => parseInt(norm(hex).slice(i, i + 2), 16));
export const toHex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();

/** Flatten a colour with opacity over a background (what the eye actually sees). */
export const over = (fg, alpha, bg) => toHex(rgb(fg).map((v, i) => v * alpha + rgb(bg)[i] * (1 - alpha)));

function lum(hex) {
  const c = rgb(hex).map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
/** WCAG 2.x contrast ratio. */
export function contrast(a, b) {
  const [x, y] = [lum(a), lum(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
/** sRGB hex -> OKLab, a space where distance tracks perceived difference. */
export function oklab(hex) {
  const [r, g, b] = rgb(hex).map((v) => lin(v / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
export const deltaE = (a, b) => {
  const [p, q] = [oklab(a), oklab(b)];
  return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
};

/**
 * Agglomerative clustering with complete linkage: two groups merge only if
 * every pair of colours across them is closer than `threshold`.
 * `items` = [{ hex, uses }]. Returns groups sorted by total uses.
 */
export function cluster(items, threshold) {
  let groups = items.map((c) => [c]);
  for (;;) {
    let best = null;
    for (let i = 0; i < groups.length; i++) {
      for (let j = i + 1; j < groups.length; j++) {
        let max = 0;
        for (const a of groups[i]) for (const b of groups[j]) max = Math.max(max, deltaE(a.hex, b.hex));
        if (max < threshold && (!best || max < best[2])) best = [i, j, max];
      }
    }
    if (!best) break;
    groups[best[0]] = groups[best[0]].concat(groups[best[1]]);
    groups.splice(best[1], 1);
  }
  const total = (g) => g.reduce((s, c) => s + c.uses, 0);
  return groups.map((g) => g.sort((a, b) => b.uses - a.uses)).sort((a, b) => total(b) - total(a));
}
