// Guards for the palette proposal (stories/foundations/palette-proposal.js):
// 1. every text/background pair the app uses reaches WCAG AA (4.5:1);
// 2. no rule introduces a colour outside the six base colours.
import { describe, it, expect } from 'vitest';
import { BASE, flat, PROPOSED_CSS, PROPOSED_CALENDAR_CSS } from '../stories/foundations/palette-proposal.js';
import { contrast, over, rgb, toHex } from '../stories/foundations/colour-utils.js';

const { ink, paper, surface, clay, moss, honey } = BASE;
const mix = (a, b, wA) => toHex(rgb(a).map((v, i) => v * wA + rgb(b)[i] * (1 - wA)));

// [where in the app, text colour, background colour] — both as the eye sees them.
const PAIRS = [
  ['body text on paper', ink, paper],
  ['body text on cards', ink, surface],
  ['muted text on paper', flat('text-muted', paper), paper],
  ['muted text on cards', flat('text-muted', surface), surface],
  ['primary button', surface, clay],
  ['primary button, hover', surface, mix(clay, ink, 0.82)],
  ['danger button text', clay, surface],
  ['grade >= 7', moss, over(moss, 0.16, surface)],
  ['grade 5 - 6.9', moss, over(moss, 0.06, surface)],
  ['grade 4 - 4.9', ink, over(honey, 0.14, surface)],
  ['grade < 4', ink, over(clay, 0.1, surface)],
  ['privacy note', ink, over(honey, 0.14, paper)],
  ['selected chip / month (calendar)', ink, over(clay, 0.1, surface)],
  ['calendar event, clay course', ink, over(clay, 0.1, surface)],
  ['calendar event, moss course', ink, over(moss, 0.12, surface)],
  ['calendar event, honey course', ink, over(honey, 0.14, surface)],
  ['calendar event, General', ink, paper],
  ['toast', paper, ink],
];

describe('palette proposal: contrast', () => {
  it.each(PAIRS)('%s reaches 4.5:1', (_, fg, bg) => {
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('palette proposal: only the six base colours', () => {
  const allowed = new Set(Object.values(BASE).map((h) => h.toUpperCase()));
  const allowedRgb = new Set(Object.values(BASE).map((h) => rgb(h).join(' ')));
  // Comments may mention today's colours; only real declarations count.
  const css = (PROPOSED_CSS + PROPOSED_CALENDAR_CSS).replace(/\/\*[\s\S]*?\*\//g, '');

  it('every hex value is a base colour', () => {
    const stray = (css.match(/#[0-9a-fA-F]{6}\b/g) || []).filter((h) => !allowed.has(h.toUpperCase()));
    expect(stray).toEqual([]);
  });

  it('every rgb() with opacity is a base colour', () => {
    const stray = [...css.matchAll(/rgb\((\d+) (\d+) (\d+) \//g)].map((m) => `${m[1]} ${m[2]} ${m[3]}`).filter((t) => !allowedRgb.has(t));
    expect(stray).toEqual([]);
  });
});
