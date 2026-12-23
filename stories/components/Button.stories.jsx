import { Html, Label, source } from '../_specimen';

// Every class combination the app uses (grep over quadern.html, quadern.js, app/).
// Labels are real labels from the app, in Catalan as teachers see them.
const DEFAULT_SIZE = [
  ['Default', '<button type="button" class="btn">Crear compte</button>'],
  ['Primary', '<button type="button" class="btn btn-clay">Entrar →</button>'],
  ['Ghost', '<button type="button" class="btn btn-ghost">Cancel·lar</button>'],
  ['Danger', '<button type="button" class="btn btn-danger">Eliminar curs</button>'],
];
const SMALL = [
  ['Default', '<button type="button" class="btn btn-sm">✏️ Editar perfil</button>'],
  ['Primary', '<button type="button" class="btn btn-clay btn-sm">+ Nou curs</button>'],
  ['Danger', '<button type="button" class="btn btn-sm btn-danger">Tancar sessió</button>'],
];

export default {
  title: 'Components/Button',
};

export const Variants = {
  parameters: source(DEFAULT_SIZE.map((b) => b[1]), SMALL.map((b) => b[1])),
  render: () => (
    <div className="sj-grid" style={{ gridTemplateColumns: '70px repeat(4, max-content)' }}>
      <Label>Size</Label>
      {DEFAULT_SIZE.map(([l]) => <Label key={l}>{l}</Label>)}
      <Label>Default</Label>
      {DEFAULT_SIZE.map(([l, h]) => <Html key={l} html={h} />)}
      <Label>Small</Label>
      {SMALL.map(([l, h]) => <Html key={l} html={h} />)}
    </div>
  ),
};

// State columns. Hover is forced with storybook-addon-pseudo-states, which
// applies the real :hover rules from quadern.css. Disabled is the real
// attribute, styled by .btn:disabled (faded to 45%). There is no Focus column:
// quadern.css has no focus rule for .btn, so focus is the browser's own ring,
// which can't be forced in a static preview (Tab into the canvas to see it).
const withState = (h, state) =>
  state === 'Hover' ? h.replace('class="', 'class="is-hover ')
  : state === 'Disabled' ? h.replace('<button ', '<button disabled ')
  : h;
const STATES = ['Rest', 'Hover', 'Disabled'];

export const States = {
  parameters: {
    pseudo: { hover: ['.is-hover'] },
    ...source(
      '<!-- Disabled: set the attribute; .btn:disabled fades it, no extra class -->',
      withState(DEFAULT_SIZE[3][1], 'Disabled'),
    ),
  },
  render: () => (
    <div className="sj-grid" style={{ gridTemplateColumns: '70px repeat(3, max-content)' }}>
      <Label>Variant</Label>
      {STATES.map((s) => <Label key={s}>{s}</Label>)}
      {DEFAULT_SIZE.map(([l, h]) => [
        <Label key={l}>{l}</Label>,
        ...STATES.map((s) => <Html key={l + s} html={withState(h, s)} />),
      ])}
    </div>
  ),
};
