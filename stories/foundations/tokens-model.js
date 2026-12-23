// Reads app/tokens.css and resolves colours the way the browser does.
// Shared by the "Design tokens" page and tests/tokens.test.js, so the page and
// the test can never disagree.

export const BASE = ['ink', 'paper', 'surface', 'clay', 'moss', 'honey', 'sky'];
export const WHITE = '#FFFFFF';
export const PAPER = '#F6F2EA';

const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '');

/** Parse `:root` custom properties into { name: { value, comment, group } }. */
export function parseTokens(css) {
  const out = {};
  let group = '';
  for (const line of css.split('\n')) {
    const g = line.match(/\/\*\s*──\s*(.+?)\s*──\s*\*\//);
    if (g) { group = g[1]; continue; }
    const m = line.match(/^\s*--([a-z0-9-]+)\s*:\s*([^;]+);\s*(?:\/\*\s*(.*?)\s*\*\/)?/);
    if (m) out[m[1]] = { value: m[2].trim(), comment: m[3] || '', group };
  }
  return out;
}

/** All hex values written in the file (comments excluded). */
export const hexValues = (css) => stripComments(css).match(/#[0-9a-fA-F]{3,6}\b/g) || [];

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
const blend = (a, b, w) => hex(rgb(a).map((v, i) => v * w + rgb(b)[i] * (1 - w)));

/** Resolve a CSS colour value to the opaque colour seen over `bg`. */
export function resolve(tokens, value, bg = WHITE) {
  value = value.trim();
  if (/^#[0-9a-f]{6}$/i.test(value)) return value.toUpperCase();
  const v = value.match(/^var\(--([a-z0-9-]+)\)$/);
  if (v) {
    if (!tokens[v[1]]) throw new Error('Unknown token --' + v[1]);
    return resolve(tokens, tokens[v[1]].value, bg);
  }
  const m = value.match(/^color-mix\(in srgb,\s*(var\(--[a-z0-9-]+\))\s+(\d+)%,\s*(transparent|var\(--[a-z0-9-]+\))\)$/);
  if (m) {
    const a = resolve(tokens, m[1], bg);
    const other = m[3] === 'transparent' ? bg : resolve(tokens, m[3], bg);
    return blend(a, other, Number(m[2]) / 100);
  }
  throw new Error('Cannot resolve ' + value);
}

function lum(h) {
  const c = rgb(h).map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
export function contrast(a, b) {
  const [x, y] = [lum(a), lum(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** Is this token a colour (as opposed to a font, radius or shadow)? */
export const isColour = (t) => /^#|^var\(--|^color-mix/.test(t.value) && /Colour/i.test(t.group);

// Every text/background pair the app uses, grouped the way they are read:
// one row per role, each pair inside it measured on its own.
// Pair: [label, text, background, underneath]. "Underneath" only matters for
// --text-muted, the one text colour that is still transparent; the -l tints
// are opaque, so they look the same on paper and on white.
export const GROUPS = [
  { name: 'Body text', uses: 'All text on the page and on cards', pairs: [
    ['on paper', 'ink', 'paper', PAPER], ['on cards', 'ink', 'surface', WHITE]] },
  { name: 'Muted text', uses: 'Labels, hints, commit badge', pairs: [
    ['on paper', 'text-muted', 'paper', PAPER], ['on cards', 'text-muted', 'surface', WHITE]] },
  { name: 'Primary button', uses: 'Main action of each screen', pairs: [
    ['rest', 'surface', 'clay', WHITE], ['hover', 'surface', 'clay-deep', WHITE]] },
  { name: 'Accent text', uses: 'Danger button, grades below 5 as text, eyebrows, links, active tab, selected chip', pairs: [
    ['on cards', 'clay-deep', 'surface', WHITE], ['on paper', 'clay-deep', 'paper', PAPER], ['on clay-l', 'clay-deep', 'clay-l', WHITE]] },
  { name: 'Ink on a tint', uses: 'Grade below 5, privacy note, calendar events (one tint per course)', pairs: [
    ['clay-l', 'ink', 'clay-l', WHITE], ['honey-l', 'ink', 'honey-l', WHITE], ['moss-l', 'ink', 'moss-l', WHITE], ['sky-l', 'ink', 'sky-l', WHITE]] },
  { name: 'Colour on its own tint', uses: 'Grade 7 or more, grade 5 – 6.9, "Propi" pill, import note', pairs: [
    ['moss', 'moss', 'moss-l', WHITE], ['sky', 'sky', 'sky-l', WHITE]] },
  { name: 'Toast', uses: 'Confirmation messages', pairs: [
    ['paper on ink', 'paper', 'ink', WHITE]] },
];

/** Every pair resolved: { where, group, label, fg, bg, front, back, ratio }. */
export function resolvePairs(tokens) {
  return GROUPS.flatMap((g) => g.pairs.map(([label, fg, bg, under]) => {
    const back = resolve(tokens, `var(--${bg})`, under);
    const front = resolve(tokens, `var(--${fg})`, back);
    return { where: `${g.name} · ${label}`, group: g.name, label, fg, bg, front, back, ratio: contrast(front, back) };
  }));
}

/** Groups with their resolved pairs and the worst ratio among them. */
export function resolveGroups(tokens) {
  const all = resolvePairs(tokens);
  return GROUPS.map((g) => {
    const pairs = all.filter((p) => p.group === g.name);
    return { ...g, pairs, min: Math.min(...pairs.map((p) => p.ratio)) };
  });
}
