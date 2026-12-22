// Guards for app/tokens.css, the single source of colour:
// 1. only seven base colours; every other colour derives from them;
// 2. the app's stylesheets don't define colours of their own;
// 3. every text/background pair the app uses reaches WCAG AA (4.5:1);
// 4. accent text never uses plain --clay (4.33:1 on paper).
import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import { BASE, parseTokens, hexValues, resolve, resolvePairs, isColour } from '../stories/foundations/tokens-model.js';

const root = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const css = read('app/tokens.css');
const tokens = parseTokens(css);

describe('tokens: palette', () => {
  it('has exactly seven base colours, and they are the only hex values', () => {
    expect(hexValues(css)).toHaveLength(7);
    for (const b of BASE) expect(tokens[b]?.value).toMatch(/^#[0-9A-F]{6}$/i);
  });

  it('every other colour token resolves to a mix of base colours', () => {
    const derived = Object.entries(tokens).filter(([k, t]) => isColour(t) && !BASE.includes(k));
    expect(derived.length).toBeGreaterThan(0);
    for (const [k] of derived) expect(() => resolve(tokens, `var(--${k})`), k).not.toThrow();
  });

  it.each(['public/quadern.css', 'app/programacio/programacio-calendari.css'])('%s defines no colours of its own', (f) => {
    const body = read(f).replace(/\/\*[\s\S]*?\*\//g, '');
    expect(body.match(/#[0-9a-fA-F]{3,6}\b|rgba?\(|:root/g)).toBeNull();
  });
});

describe('tokens: contrast (WCAG AA 4.5:1)', () => {
  it.each(resolvePairs(tokens).map((p) => [p.where, p]))('%s', (_, p) => {
    expect(p.ratio).toBeGreaterThanOrEqual(4.5);
  });
});

describe('tokens: accent text', () => {
  const files = ['public/quadern.css', 'public/quadern.html', 'public/quadern.js', 'app/programacio/programacio-calendari.css'];
  it.each(files)('%s never sets text colour to plain --clay', (f) => {
    expect(read(f).match(/(?<![-\w])color:\s*var\(--clay\)/g)).toBeNull();
  });
});
