// Everything on the Design tokens page is read from app/tokens.css at build
// time (Vite ?raw import) and resolved by tokens-model.js — nothing is copied.
import css from '../../app/tokens.css?raw';
import { BASE, PAPER, WHITE, parseTokens, resolve, resolveGroups, isColour } from './tokens-model';

const tokens = parseTokens(css);
const entries = Object.entries(tokens);

const th = { textAlign: 'left', fontSize: 10.5, fontWeight: 700, letterSpacing: '.07em', textTransform: 'uppercase', color: 'var(--text-muted)', padding: '4px 8px', borderBottom: '1px solid var(--border)' };
const td = { padding: '5px 8px', fontSize: 13, borderBottom: '1px solid var(--border)', verticalAlign: 'middle' };
const code = { fontFamily: 'ui-monospace, Menlo, monospace', fontSize: 12 };
const Swatch = ({ value, bg = WHITE, size = 26 }) => (
  <span style={{ width: size, height: size, borderRadius: 6, background: bg, display: 'inline-grid', flexShrink: 0, boxShadow: 'inset 0 0 0 1px var(--border)' }}>
    <span style={{ background: value, borderRadius: 6 }} />
  </span>
);

// Older names the app's CSS and JS still use, shown next to the token they point to.
const aliasesOf = (k) => entries
  .filter(([, t]) => /names the app/.test(t.group) && t.value === `var(--${k})`)
  .map(([a]) => '--' + a);
const Aka = ({ k }) => {
  const a = aliasesOf(k);
  return a.length ? <div style={{ ...code, fontSize: 11, color: 'var(--text-muted)' }}>also {a.join(', ')}</div> : null;
};

// color-mix(...) in plain words: "ink at 70%" or "80% clay + ink".
const plain = (v) => {
  const m = v.match(/^color-mix\(in srgb,\s*var\(--([a-z0-9-]+)\)\s+(\d+)%,\s*(transparent|var\(--([a-z0-9-]+)\))\)$/);
  if (!m) return v;
  return m[3] === 'transparent' ? `${m[1]} at ${m[2]}%` : `${m[2]}% ${m[1]} + ${m[4]}`;
};

/** The seven base colours. */
export function BaseColours() {
  return (
    <div className="sb-unstyled" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: 8 }}>
      {BASE.map((k) => (
        <div key={k} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '6px 8px', border: '1px solid var(--border)', borderRadius: 8, background: 'var(--surface)' }}>
          <Swatch value={tokens[k].value} size={34} />
          <div style={{ lineHeight: 1.3 }}>
            <div style={{ ...code, fontWeight: 700, color: 'var(--ink)' }}>--{k} <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}>{tokens[k].value}</span></div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{tokens[k].comment}</div>
            <Aka k={k} />
          </div>
        </div>
      ))}
    </div>
  );
}

// Derived colours, by job. Any derived token not listed here still shows, under "Other".
const DERIVED_GROUPS = [
  ['Text and lines', ['text-muted', 'border', 'border-strong'], 'Ink at lower strength. Transparent, so they adapt to paper and to white.'],
  ['Accent', ['clay-deep'], 'Clay darkened with ink: primary hover and accent text.'],
  ['Tints', ['clay-l', 'moss-l', 'honey-l', 'sky-l'], 'Light backgrounds. Opaque, so they look the same on paper and on white.'],
];

/** Derived colours, grouped by job, each with its recipe in plain words. */
export function DerivedColours() {
  const derived = entries.filter(([k, t]) => isColour(t) && !BASE.includes(k) && /Colour: derived/.test(t.group)).map(([k]) => k);
  const listed = DERIVED_GROUPS.flatMap((g) => g[1]);
  const rest = derived.filter((k) => !listed.includes(k));
  const groups = [...DERIVED_GROUPS.map(([n, ks, note]) => [n, ks.filter((k) => derived.includes(k)), note]), ...(rest.length ? [['Other', rest, '']] : [])];
  return (
    <div className="sb-unstyled" style={{ display: 'grid', gap: 16 }}>
      {groups.map(([name, keys, note]) => (
        <div key={name}>
          <div className="sj-label">{name}</div>
          {note ? <div style={{ fontSize: 12.5, color: 'var(--text-muted)', margin: '2px 0 8px' }}>{note}</div> : null}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: 8 }}>
            {keys.map((k) => (
              <div key={k} title={tokens[k].value} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '6px 8px', border: '1px solid var(--border)', borderRadius: 8, background: 'var(--surface)' }}>
                <Swatch value={tokens[k].value} bg={PAPER} size={30} />
                <div style={{ lineHeight: 1.3 }}>
                  <div style={{ ...code, fontWeight: 700, color: 'var(--ink)' }}>--{k}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{plain(tokens[k].value)} · <span style={code}>{resolve(tokens, tokens[k].value, PAPER)}</span></div>
                  <Aka k={k} />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/** Fonts, radii and shadows. */
export function TypeRadiusShadow() {
  const group = (g) => entries.filter(([, t]) => t.group === g);
  const card = { border: '1px solid var(--border)', borderRadius: 8, background: 'var(--surface)', padding: '10px 12px' };
  return (
    <div className="sb-unstyled" style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr 1fr', gap: 12 }}>
      <div style={card}>
        <div className="sj-label" style={{ marginBottom: 6 }}>Typography</div>
        {group('Typography').map(([k, t]) => (
          <div key={k} style={{ marginBottom: 8 }}>
            <div style={{ fontFamily: t.value, fontSize: k === 'font-heading' ? 24 : 15, fontWeight: k === 'font-heading' ? 500 : 400, color: 'var(--ink)', lineHeight: 1.2 }}>
              {k === 'font-heading' ? 'Quin curs vols obrir?' : 'Selecciona primer el curs i el trimestre.'}
            </div>
            <div style={{ ...code, color: 'var(--text-muted)' }}>--{k}: {t.value}</div>
          </div>
        ))}
      </div>
      <div style={card}>
        <div className="sj-label" style={{ marginBottom: 6 }}>Radius</div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
          {group('Radius').map(([k, t]) => (
            <div key={k} style={{ textAlign: 'center' }}>
              <div style={{ width: 54, height: 40, background: 'var(--clay-l)', border: '1px solid var(--clay)', borderRadius: t.value }} />
              <div style={{ ...code, marginTop: 4 }}>--{k}</div><div style={{ ...code, color: 'var(--text-muted)' }}>{t.value}</div>
            </div>
          ))}
        </div>
      </div>
      <div style={card}>
        <div className="sj-label" style={{ marginBottom: 6 }}>Shadow &amp; overlay</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {group('Shadow').map(([k, t]) => (
            <div key={k} style={{ fontSize: 11.5 }}>
              <div style={{ height: 26, borderRadius: 6, background: k === 'overlay' ? t.value : 'var(--surface)', boxShadow: k === 'overlay' ? 'none' : t.value, border: '1px solid var(--border)' }} />
              <div style={{ ...code, fontSize: 11, marginTop: 4 }}>--{k}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** WCAG contrast, one row per role; every pair inside a row is measured. */
export function ContrastTable() {
  const groups = resolveGroups(tokens);
  const ok = (r) => (r >= 4.5 ? 'var(--moss)' : 'var(--clay-deep)');
  return (
    <table className="sb-unstyled" style={{ borderCollapse: 'collapse', width: '100%' }}>
      <thead><tr><th style={th}>Role</th><th style={th}>Pairs</th><th style={th}>Worst</th></tr></thead>
      <tbody>
        {groups.map((g) => (
          <tr key={g.name}>
            <td style={{ ...td, width: '34%' }}>
              <div style={{ fontWeight: 700 }}>{g.name}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{g.uses}</div>
            </td>
            <td style={td}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '8px 16px' }}>
                {g.pairs.map((p) => (
                  <span key={p.label} title={`${p.fg} / ${p.bg}`} style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                    <span style={{ background: p.back, color: p.front, padding: '2px 8px', borderRadius: 6, fontWeight: 700, fontSize: 12.5, boxShadow: 'inset 0 0 0 1px var(--border)' }}>Aa 6,5</span>
                    <span style={{ fontSize: 12 }}>{p.label} <span style={{ ...code, color: ok(p.ratio) }}>{p.ratio.toFixed(2)}</span></span>
                  </span>
                ))}
              </div>
            </td>
            <td style={{ ...td, fontWeight: 700, color: ok(g.min), whiteSpace: 'nowrap' }}>{g.min.toFixed(2)} {g.min >= 4.5 ? 'AA' : 'Fail'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
