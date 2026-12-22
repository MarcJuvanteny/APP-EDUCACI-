// Current colour audit. Everything on this page is computed from the app's own
// source files at build time (Vite ?raw imports); no value is copied by hand.
import quadernCss from '../../public/quadern.css?raw';
import quadernHtml from '../../public/quadern.html?raw';
import quadernJs from '../../public/quadern.js?raw';
import calendarCss from '../../app/programacio/programacio-calendari.css?raw';
import calendarJsx from '../../app/_components/weekly-calendar.jsx?raw';

import { norm, contrast, cluster, deltaE } from './colour-utils';
import { targets, roleOf, BASE, flat, DERIVED } from './palette-proposal';

// Every source file under app/ except the server API (no UI there).
const appFiles = Object.entries(
  import.meta.glob(['../../app/**/*.{css,js,jsx}', '!../../app/api/**'], { query: '?raw', import: 'default', eager: true }),
);

const HEX = /#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g;

function rootVars(css) {
  const root = css.match(/:root\s*\{([^}]*)\}/);
  if (!root) return [];
  return [...root[1].matchAll(/--([a-z0-9-]+)\s*:\s*([^;]+);/gi)].map((m) => ({ name: m[1], value: m[2].trim() }));
}

const count = (src, needle) => src.split(needle).length - 1;

/**
 * Every colour in the app with its real number of uses: a colour defined as a
 * variable counts each var(--x) use in the files that see that :root; a
 * literal hex counts once per occurrence.
 */
function allColours() {
  const uses = {};
  const add = (hex, n) => { uses[norm(hex)] = (uses[norm(hex)] || 0) + n; };
  const gradebook = [quadernCss, quadernHtml, quadernJs];
  const sources = [['quadern.css', quadernCss, gradebook], ['quadern.html', quadernHtml, gradebook], ['quadern.js', quadernJs, gradebook],
    ...appFiles.map(([p, src]) => [p, src, [src, ...(p.endsWith('programacio-calendari.css') ? [calendarJsx] : [])]])];
  for (const [, src, scope] of sources) {
    for (const v of rootVars(src).filter((x) => /^#[0-9a-f]{3,6}$/i.test(x.value))) {
      add(v.value, scope.reduce((s, f) => s + count(f, `var(--${v.name})`), 0));
    }
    for (const m of src.replace(/:root\s*\{[^}]*\}/, '').match(HEX) || []) add(m, 1);
  }
  return Object.entries(uses).map(([hex, n]) => ({ hex, uses: n }));
}

const Swatch = ({ hex }) => (
  <span style={{ width: 22, height: 22, borderRadius: 5, background: hex, border: '1px solid rgba(38,34,32,.15)', display: 'inline-block', flexShrink: 0 }} />
);

const th = { textAlign: 'left', fontSize: 10.5, letterSpacing: '.06em', textTransform: 'uppercase', color: '#6E665E', padding: '4px 8px', borderBottom: '1px solid #E4DCCE' };
const td = { padding: '4px 8px', fontSize: 13, borderBottom: '1px solid #F0ECE4', verticalAlign: 'middle' };

/** Gradebook variables from quadern.css :root, with usage counts per file. */
export function GradebookVariables() {
  const gradebookSrc = quadernCss.replace(/:root\s*\{[^}]*\}/, '');
  const rows = rootVars(quadernCss)
    .filter((v) => v.value.startsWith('#'))
    .map((v) => {
      const css = count(gradebookSrc, `var(--${v.name})`);
      const html = count(quadernHtml, `var(--${v.name})`);
      const js = count(quadernJs, `var(--${v.name})`);
      return { ...v, css, html, js, total: css + html + js };
    })
    .sort((a, b) => b.total - a.total);
  return (
    <table style={{ borderCollapse: 'collapse', width: '100%' }}>
      <thead><tr>
        <th style={th}>Variable</th><th style={th}>Hex</th><th style={th}>CSS</th><th style={th}>HTML</th><th style={th}>JS</th><th style={th}>Total</th>
      </tr></thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.name}>
            <td style={td}><span style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}><Swatch hex={r.value} /><code>--{r.name}</code></span></td>
            <td style={td}><code>{r.value}</code></td>
            <td style={td}>{r.css}</td><td style={td}>{r.html}</td><td style={td}>{r.js}</td>
            <td style={{ ...td, fontWeight: 700, color: r.total === 0 ? '#B5562F' : undefined }}>{r.total}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Literal hex colours (outside :root), grouped by colour, for a set of sources. */
export function LiteralColours({ source }) {
  const sources = {
    gradebook: quadernCss.replace(/:root\s*\{[^}]*\}/, '') + quadernHtml + quadernJs,
    calendar: calendarCss + calendarJsx,
  };
  const counts = {};
  for (const m of (sources[source] || '').match(HEX) || []) counts[norm(m)] = (counts[norm(m)] || 0) + 1;
  const list = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  return (
    <div>
      <p style={{ margin: '0 0 8px', fontSize: 13, color: '#6E665E' }}>
        <strong style={{ color: '#262220' }}>{list.length}</strong> distinct colours, {list.reduce((s, [, n]) => s + n, 0)} uses.
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(118px, 1fr))', gap: 6 }}>
        {list.map(([hex, n]) => (
          <div key={hex} style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 12 }}>
            <Swatch hex={hex} /><code style={{ fontSize: 11.5 }}>{hex}</code><span style={{ color: '#6E665E' }}>×{n}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** WCAG contrast for the text/background pairs the gradebook actually uses. */
export function ContrastTable() {
  const v = Object.fromEntries(rootVars(quadernCss).map((x) => [x.name, x.value]));
  const pairs = [
    ['Body text', 'ink', 'paper'],
    ['Secondary text (labels)', 'ink2', 'surface'],
    ['Muted text (.sec, table headers)', 'ink3', 'surface'],
    ['Muted text on cream', 'ink3', 'paper'],
    ['Primary button', '#FFFFFF', 'clay'],
    ['Danger button text', 'clay', 'surface'],
    ['Grade ≥ 7', 'moss', 'moss-l'],
    ['Grade 5 – 6.9', 'sky', 'sky-l'],
    ['Grade 4 – 4.9', 'honey', 'honey-l'],
    ['Grade < 4', 'clay', 'clay-l'],
    ['Privacy note', 'honey', 'honey-l'],
  ];
  const val = (k) => (k.startsWith('#') ? k : v[k]);
  return (
    <table style={{ borderCollapse: 'collapse', width: '100%' }}>
      <thead><tr><th style={th}>Where</th><th style={th}>Sample</th><th style={th}>Text / background</th><th style={th}>Ratio</th><th style={th}>AA (4.5)</th></tr></thead>
      <tbody>
        {pairs.map(([label, fg, bg]) => {
          const r = contrast(val(fg), val(bg));
          const ok = r >= 4.5;
          return (
            <tr key={label}>
              <td style={td}>{label}</td>
              <td style={td}><span style={{ background: val(bg), color: val(fg), padding: '2px 8px', borderRadius: 6, fontWeight: 600, fontSize: 12.5, border: '1px solid rgba(38,34,32,.1)' }}>Aa 8,5</span></td>
              <td style={td}><code>{fg.startsWith('#') ? fg : '--' + fg}</code> / <code>--{bg}</code></td>
              <td style={{ ...td, fontWeight: 700 }}>{r.toFixed(2)}</td>
              <td style={{ ...td, fontWeight: 700, color: ok ? '#566B47' : '#B5562F' }}>{ok ? 'Pass' : 'Fail'}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

/**
 * Groups of colours that look almost the same (OKLab distance below
 * `threshold` for every pair in the group), with the proposal colour each
 * group would move to (nearest match by OKLab distance).
 */
export function SimilarColours({ threshold = 0.06 }) {
  const items = allColours();
  const groups = cluster(items, threshold);
  const tg = targets();
  const total = items.reduce((s, c) => s + c.uses, 0);
  return (
    <div>
      <p style={{ margin: '0 0 10px', fontSize: 13.5, color: '#6E665E' }}>
        <strong style={{ color: '#262220' }}>{items.length}</strong> distinct colours across the app,
        used <strong style={{ color: '#262220' }}>{total}</strong> times, fall into{' '}
        <strong style={{ color: '#B5562F' }}>{groups.length}</strong> groups of near-identical colours.
      </p>
      <table style={{ borderCollapse: 'collapse', width: '100%' }}>
        <thead><tr>
          <th style={th}>Uses</th><th style={th}>Colours in the group (most used first)</th><th style={th}>Would become</th>
        </tr></thead>
        <tbody>
          {groups.map((g) => {
            const nearest = (hex) => tg.reduce((best, x) => (deltaE(hex, x.hex) < deltaE(hex, best.hex) ? x : best)).name;
            const roles = [...new Set(g.map((c) => roleOf(c.hex, nearest)))];
            const swatchOf = (r) => BASE[r] || (DERIVED.some((d) => d[0] === r) ? flat(r) : '#fff');
            return (
              <tr key={g[0].hex}>
                <td style={{ ...td, fontWeight: 700, width: 50 }}>{g.reduce((s, c) => s + c.uses, 0)}</td>
                <td style={td}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 10px' }}>
                    {g.map((c) => (
                      <span key={c.hex} title={'→ ' + roleOf(c.hex, nearest)} style={{ display: 'inline-flex', gap: 5, alignItems: 'center', fontSize: 11.5 }}>
                        <Swatch hex={c.hex} /><code style={{ fontSize: 11 }}>{c.hex}</code><span style={{ color: '#6E665E' }}>×{c.uses}</span>
                      </span>
                    ))}
                  </div>
                </td>
                <td style={{ ...td, whiteSpace: 'nowrap' }}>
                  {roles.map((r) => (
                    <div key={r} style={{ display: 'flex', gap: 6, alignItems: 'center', margin: '2px 0' }}><Swatch hex={swatchOf(r)} /><code>{r}</code></div>
                  ))}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
