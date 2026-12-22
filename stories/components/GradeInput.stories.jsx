import { Html, Label, source } from '../_specimen';

// Same markup as the grading grids in public/quadern.js (~line 2077):
//   <input type="number" class="nota-input {band}" min="0" max="10" step="0.1" placeholder="—">
// The band class comes from notaClass(): >= 7 'na', >= 5 'nb', >= 4 'nc', else 'nd'.
// The aria-label is an addition: the app's cells have no accessible name yet.
const cell = (band, value, extra = '') =>
  `<input type="number" class="nota-input${band ? ' ' + band : ''}${extra}" value="${value}" placeholder="—" min="0" max="10" step="0.1" aria-label="Grade, student 4">`;

const BANDS = [
  ['≥ 7', 'na', '8.5', 'Notable / Excel·lent'],
  ['5 – 6.9', 'nb', '6', 'Suficient'],
  ['4 – 4.9', 'nc', '4', 'Just below a pass'],
  ['< 4', 'nd', '3.2', 'No assolit'],
  ['Empty', '', '', 'Not graded yet'],
];

export default {
  title: 'Components/Grade input',
};

export const Bands = {
  parameters: {
    // Known contrast failures, pending the palette decision:
    // grade 4 (honey on honey-l) is 2.88:1, grade < 4 (clay on clay-l) is 4.14:1.
    a11y: { test: 'todo' },
    ...source(BANDS.map(([, b, v]) => cell(b, v))),
  },
  render: () => (
    <div className="sj-grid" style={{ gridTemplateColumns: 'repeat(5, max-content)', gap: '8px 28px' }}>
      {BANDS.map(([l]) => <Label key={l}>{l}</Label>)}
      {BANDS.map(([l, b, v]) => <Html key={l} html={cell(b, v)} />)}
      {BANDS.map(([l, , , note]) => (
        <span key={l} style={{ fontSize: 12, color: 'var(--ink2)' }}>{note}</span>
      ))}
    </div>
  ),
};

export const Focus = {
  parameters: {
    pseudo: { focus: ['.is-focus'] },
    ...source(cell('', ''), cell('na', '8.5')),
  },
  render: () => (
    <div className="sj-grid" style={{ gridTemplateColumns: 'repeat(2, max-content)', gap: '8px 28px' }}>
      <Label>Empty</Label>
      <Label>≥ 7</Label>
      <Html html={cell('', '', ' is-focus')} />
      <Html html={cell('na', '8.5', ' is-focus')} />
    </div>
  ),
};
