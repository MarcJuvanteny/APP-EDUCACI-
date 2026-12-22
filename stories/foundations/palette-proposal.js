// PROPOSAL, not applied to the app. Six base colours; everything else is one of
// them with opacity. Used by the "Palette proposal" page and the "Similar
// colours" mapping on the Colour audit page.
import { over } from './colour-utils.js';

export const BASE = {
  ink: '#262220',
  paper: '#F6F2EA',
  surface: '#FFFFFF',
  clay: '#B5562F',
  moss: '#566B47',
  honey: '#B98627',
};

// Derived roles: [name, base, opacity, what it replaces today]
export const DERIVED = [
  ['text-muted', 'ink', 0.7, '--ink2, --ink3 and the greys #666, #888, #999, #AAA…'],
  ['border', 'ink', 0.12, '--line, #DDD and the beige borders'],
  ['border-strong', 'ink', 0.2, '--line2 and the calendar --gray'],
  ['clay-tint', 'clay', 0.1, '--clay-l, --brun-l'],
  ['moss-tint', 'moss', 0.12, '--moss-l'],
  ['honey-tint', 'honey', 0.14, '--honey-l'],
];

/** What each derived role looks like flattened over a background. */
export const flat = (role, bg = BASE.surface) => {
  const [, base, a] = DERIVED.find((d) => d[0] === role);
  return over(BASE[base], a, bg);
};

/** Every colour of the proposal as the eye sees it, for nearest-match mapping. */
export function targets() {
  return [
    ...Object.entries(BASE).map(([name, hex]) => ({ name, hex })),
    ...DERIVED.flatMap(([name]) => [
      { name, hex: flat(name, BASE.surface) },
      { name, hex: flat(name, BASE.paper) },
    ]),
  ];
}

// The same proposal as CSS custom properties, scoped to `.sj-proposed`, so the
// real quadern.css rules render with it side by side with today's values.
// Rule-level changes are listed explicitly; they are part of the proposal.
export const PROPOSED_CSS = `
.sj-proposed {
  --ink: #262220; --paper: #F6F2EA; --surface: #FFFFFF;
  --clay: #B5562F; --moss: #566B47; --honey: #B98627;
  --ink2: rgb(38 34 32 / .7);  --ink3: rgb(38 34 32 / .7);
  --line: rgb(38 34 32 / .12); --line2: rgb(38 34 32 / .2);
  --clay-l: rgb(181 86 47 / .1); --moss-l: rgb(86 107 71 / .12); --honey-l: rgb(185 134 39 / .14);
  /* colours that disappear */
  --sky: var(--moss); --sky-l: rgb(86 107 71 / .06);
  --plum: var(--clay); --plum-l: var(--clay-l);
  --brun: var(--clay); --brun-l: var(--clay-l);
}
/* Primary hover: today a separate hex (#9C4423); proposed = clay mixed with ink. */
.sj-proposed .btn-clay:hover, .sj-proposed .btn-clay.is-hover { background: color-mix(in srgb, var(--clay) 82%, var(--ink)); }
/* Grades: text in ink (honey and clay text can't reach 4.5:1 on their tints);
   the band is carried by the tint and a border in the band colour. */
.sj-proposed .nota-input.na { color: var(--moss); background: rgb(86 107 71 / .16); border-color: var(--moss); }
.sj-proposed .nota-input.nb { color: var(--moss); background: rgb(86 107 71 / .06); border-color: rgb(86 107 71 / .45); }
.sj-proposed .nota-input.nc { color: var(--ink); background: var(--honey-l); border-color: var(--honey); }
.sj-proposed .nota-input.nd { color: var(--ink); background: var(--clay-l); border-color: var(--clay); }
/* Privacy note: honey text fails contrast; ink text on the honey tint. */
.sj-proposed .privacy-note { color: var(--ink); }
`;

// Where each of today's colours goes, by role (what it is used for), not by
// nearest colour: a light grey used for text becomes muted text, not a border.
const ROLE_OF = {
  // muted / secondary text
  '#6E665E': 'text-muted', '#A89F94': 'text-muted', '#666666': 'text-muted', '#888888': 'text-muted',
  '#999999': 'text-muted', '#AAAAAA': 'text-muted', '#555555': 'text-muted', '#444444': 'text-muted',
  '#6F6557': 'text-muted', '#6E6659': 'text-muted', '#6B6558': 'text-muted', '#6B6356': 'text-muted',
  '#5D5548': 'text-muted', '#7F7666': 'text-muted', '#8B8371': 'text-muted',
  // body text
  '#262220': 'ink', '#222222': 'ink', '#2F2B24': 'ink', '#2E2B25': 'ink', '#2E2A22': 'ink',
  // borders
  '#E4DCCE': 'border', '#DDDDDD': 'border', '#DFD2BC': 'border',
  '#D6CCB9': 'border-strong', '#C9BFA9': 'border-strong',
  // tints
  '#FBEAE0': 'clay-tint', '#F2EAE0': 'clay-tint', '#F1E8F1': 'clay-tint',
  '#EAEFE3': 'moss-tint', '#E6EFF2': 'moss-tint', '#FBF1DE': 'honey-tint',
  // colours that disappear
  '#3C6B82': 'moss', '#6B4A6E': 'clay', '#6B4C2A': 'clay', '#9C4423': 'clay', '#CA4F32': 'clay',
};

/** Proposal role for one of today's colours: explicit role, else nearest proposal colour. */
export function roleOf(hex, nearest) {
  return ROLE_OF[hex.toUpperCase()] || nearest(hex);
}

// The planning calendar (programacio-calendari.css) mapped onto the same six
// colours. Every hand-picked beige goes to one role.
export const PROPOSED_CALENDAR_CSS = `
:root {
  --bg: #F6F2EA; --paper: #F6F2EA;
  --line: rgb(38 34 32 / .12); --gray: rgb(38 34 32 / .2);
  --muted: rgb(38 34 32 / .7); --text: #262220;
  --clay: #B5562F; --moss: #566B47; --honey: #B98627; --sky: #566B47; --plum: #B5562F;
}
/* page: flat paper, no beige gradients */
.spg-root { background: #F6F2EA !important; }
/* surfaces: white */
.cal-grid, .cc.today, .inp, .chip, .btn:not(.btn-clay), .nav-btn, .today-btn, .det-nota, .sidebar-mes:hover { background: #FFFFFF !important; }
/* strips: paper */
.dh, .dh-time, .tc { background: #F6F2EA !important; }
/* selected / today: the same terracotta tint as the gradebook */
.sidebar-mes.actiu, .chip.on { background: rgb(181 86 47 / .1) !important; border-color: #B5562F !important; }
.dh-today { background: rgb(181 86 47 / .1) !important; }
/* borders: ink with opacity */
.sidebar-mes:hover, .inp, .chip, .btn:not(.btn-clay), .nav-btn, .today-btn { border-color: rgb(38 34 32 / .12) !important; }
.det-nota { border-color: rgb(38 34 32 / .2) !important; }
/* text greys: one muted text */
.spg-sidebar-title, .dh-name, .tc, .flbl, .det-curs, .det-meta { color: rgb(38 34 32 / .7) !important; }
.dh-num { color: #262220 !important; }
.toast { background: #262220 !important; }
.now-line { border-top-color: #B5562F !important; }
.now-dot { background: #B5562F !important; }
/* Events: colours come from COLORS / COLORS_LIGHT in weekly-calendar.jsx (inline
   styles). Text goes to ink (honey and clay text fail 4.5:1 on their tints);
   the course colour stays in the fill and the border. Blue -> moss, plum -> clay,
   gray ("General") -> paper. */
.ev { color: #262220 !important; }
.ev[style*="rgb(251, 234, 224)"], .ev[style*="rgb(241, 232, 241)"] { background: rgb(181 86 47 / .1) !important; border-color: rgb(181 86 47 / .35) !important; }
.ev[style*="rgb(234, 239, 227)"], .ev[style*="rgb(230, 239, 242)"] { background: rgb(86 107 71 / .12) !important; border-color: rgb(86 107 71 / .35) !important; }
.ev[style*="rgb(251, 241, 222)"] { background: rgb(185 134 39 / .14) !important; border-color: rgb(185 134 39 / .45) !important; }
.ev[style*="rgb(237, 231, 219)"] { background: #F6F2EA !important; border-color: rgb(38 34 32 / .2) !important; }
`;

/** PROPOSED_CSS applied to the whole page instead of a .sj-proposed wrapper. */
export const PROPOSED_CSS_GLOBAL = PROPOSED_CSS.replace(/\.sj-proposed \{/, ':root {').replace(/\.sj-proposed /g, '');
