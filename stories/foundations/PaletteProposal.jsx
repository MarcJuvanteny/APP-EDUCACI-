// Side-by-side preview: the same real markup from quadern.html/quadern.js,
// rendered with today's colours and inside .sj-proposed (proposal values).
import { BASE, DERIVED, flat, PROPOSED_CSS } from './palette-proposal';
import { contrast } from './colour-utils';

const th = { textAlign: 'left', fontSize: 10.5, letterSpacing: '.06em', textTransform: 'uppercase', color: '#6E665E', padding: '4px 8px', borderBottom: '1px solid #E4DCCE' };
const td = { padding: '4px 8px', fontSize: 13, borderBottom: '1px solid #F0ECE4', verticalAlign: 'middle' };
const Swatch = ({ hex, size = 22 }) => (
  <span style={{ width: size, height: size, borderRadius: 5, background: hex, border: '1px solid rgba(38,34,32,.15)', display: 'inline-block', flexShrink: 0 }} />
);
const Ratio = ({ r }) => (
  <span style={{ fontWeight: 700, color: r >= 4.5 ? '#566B47' : '#B5562F' }}>{r.toFixed(2)} {r >= 4.5 ? 'Pass' : 'Fail'}</span>
);

export function ProposedPalette() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: 24 }}>
      <table style={{ borderCollapse: 'collapse', width: '100%' }}>
        <thead><tr><th style={th}>Base colour</th><th style={th}>Hex</th></tr></thead>
        <tbody>
          {Object.entries(BASE).map(([n, h]) => (
            <tr key={n}><td style={td}><span style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}><Swatch hex={h} /><code>{n}</code></span></td><td style={td}><code>{h}</code></td></tr>
          ))}
        </tbody>
      </table>
      <table style={{ borderCollapse: 'collapse', width: '100%' }}>
        <thead><tr><th style={th}>Derived (opacity)</th><th style={th}>Replaces today</th><th style={th}>Contrast</th></tr></thead>
        <tbody>
          {DERIVED.map(([n, base, a, replaces]) => {
            const onWhite = flat(n, BASE.surface);
            const isText = n === 'text-muted';
            return (
              <tr key={n}>
                <td style={td}><span style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}><Swatch hex={onWhite} /><code>{base} / {Math.round(a * 100)}%</code></span><div style={{ fontSize: 11.5, color: '#6E665E', marginTop: 2 }}>{n}</div></td>
                <td style={{ ...td, fontSize: 12 }}>{replaces}</td>
                <td style={{ ...td, fontSize: 12 }}>
                  {isText ? (<>on white <Ratio r={contrast(onWhite, BASE.surface)} /><br />on paper <Ratio r={contrast(flat(n, BASE.paper), BASE.paper)} /></>)
                    : n === 'border' || n === 'border-strong' ? <>vs paper {contrast(flat(n, BASE.paper), BASE.paper).toFixed(2)}, vs white {contrast(onWhite, BASE.surface).toFixed(2)}</>
                    : '—'}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// Real markup snippets (from quadern.html / quadern.js), Catalan as in the app.
const AVA = (ini, color) => `<div class="ava" style="width:30px;height:30px;font-size:11px;background:var(--${color}-l);color:var(--${color});">${ini}</div>`;
const SPECIMENS = [
  ['Buttons', `<div style="display:flex;gap:8px;flex-wrap:wrap">
    <button class="btn">Crear compte</button><button class="btn btn-clay">Entrar →</button>
    <button class="btn btn-clay is-hover">Entrar → (hover)</button><button class="btn btn-danger">Eliminar curs</button></div>`],
  ['Field, label and focus', `<div class="fg" style="margin:0"><label class="flbl">Correu electrònic</label>
    <input class="input" placeholder="nom@centre.cat" style="margin-bottom:6px"><input class="input" value="Anna Garcia" style="border-color:var(--clay)"></div>`],
  ['Card, section label, metric', `<div class="card" style="margin:0"><div class="sec">Resum del grup</div>
    <div style="display:flex;gap:8px"><div class="mc" style="flex:1"><div class="mc-l">Mitjana</div><div class="mc-v">6,8</div><div class="mc-s">3r A · 1r trimestre</div></div>
    <div class="mc" style="flex:1"><div class="mc-l">Alumnes</div><div class="mc-v">24</div><div class="mc-s">2 sense nota</div></div></div></div>`],
  ['Table', `<div class="card" style="margin:0;padding:6px 10px"><table class="tbl"><thead><tr><th>Alumne</th><th>Càlcul</th><th>Problemes</th></tr></thead>
    <tbody><tr><td>Martí</td><td>7,5</td><td>8</td></tr><tr><td>Laia</td><td>6</td><td>5,5</td></tr></tbody></table></div>`],
  ['Grades', `<div style="display:flex;gap:10px;align-items:center">
    <input class="nota-input na" value="8.5"><input class="nota-input nb" value="6"><input class="nota-input nc" value="4">
    <input class="nota-input nd" value="3.2"><input class="nota-input" placeholder="—"></div>`],
  ['Privacy note', `<div class="privacy-note" style="margin:0">Aquest comentari s'inclourà a l'informe i pot ser tractat per tercers per generar-lo. No hi introdueixis dades personals.</div>`],
  ['Avatars (colorIdx rotation)', `<div style="display:flex;gap:6px">${AVA('MR', 'sky')}${AVA('SV', 'moss')}${AVA('LE', 'honey')}${AVA('JP', 'plum')}${AVA('AO', 'clay')}</div>`],
  ['Planning tab (active)', `<div style="display:flex;gap:6px"><button class="ntab on">Inici</button>
    <button class="ntab on" data-s="programacio" style="background:var(--brun-l);color:var(--brun);border:1px solid var(--brun)">Programació</button></div>`],
];

export function SideBySide() {
  return (
    <div>
      <style>{PROPOSED_CSS}</style>
      <div className="sb-unstyled" style={{ display: 'grid', gridTemplateColumns: '150px 1fr 1fr', gap: '0 18px', alignItems: 'stretch' }}>
        <span /><div className="sj-label" style={{ padding: '0 0 6px' }}>Today</div><div className="sj-label" style={{ padding: '0 0 6px', color: '#B5562F' }}>Proposed</div>
        {SPECIMENS.map(([label, html]) => [
          <div key={label + 'l'} style={{ fontSize: 12.5, fontWeight: 600, color: '#262220', padding: '12px 0', borderTop: '1px solid #E4DCCE' }}>{label}</div>,
          <div key={label + 'a'} style={{ background: 'var(--paper)', padding: 12, borderTop: '1px solid #E4DCCE' }} dangerouslySetInnerHTML={{ __html: html }} />,
          <div key={label + 'b'} className="sj-proposed" style={{ background: 'var(--paper)', padding: 12, borderTop: '1px solid #E4DCCE' }} dangerouslySetInnerHTML={{ __html: html }} />,
        ])}
      </div>
    </div>
  );
}

// Screenshots of real app screens (no personal data), taken with Playwright:
// "before" as the app is today, "after" with the proposal CSS injected into the
// screenshot browser only. The calendar events are the sample events built
// into weekly-calendar.jsx (EVENTS_INICIALS).
const SHOTS = import.meta.glob('./proposal-shots/*.png', { eager: true, import: 'default' });
const shot = (name, v) => SHOTS[`./proposal-shots/${name}-${v}.png`];
const SCREENS = [
  ['calendar', 'Planning calendar'],
  ['calendar-new-event', 'Calendar · "Nou event" dialog'],
  ['register', 'Sign-up'],
  ['login', 'Log-in'],
];

export function InTheApp() {
  return (
    <div className="sb-unstyled" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 16px' }}>
      <div className="sj-label">Today</div>
      <div className="sj-label" style={{ color: '#B5562F' }}>Proposed</div>
      {SCREENS.map(([name, label]) => [
        <div key={name + 'h'} style={{ gridColumn: '1 / -1', fontSize: 13, fontWeight: 600, color: '#262220', marginTop: 10 }}>{label}</div>,
        <img key={name + 'b'} src={shot(name, 'before')} alt={`${label}, today`} style={{ width: '100%', border: '1px solid #E4DCCE', borderRadius: 8 }} />,
        <img key={name + 'a'} src={shot(name, 'after')} alt={`${label}, proposed`} style={{ width: '100%', border: '1px solid #E4DCCE', borderRadius: 8 }} />,
      ])}
    </div>
  );
}
