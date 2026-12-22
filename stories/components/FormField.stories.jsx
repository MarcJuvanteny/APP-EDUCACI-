import { Html, Label, source } from '../_specimen';

// Same .fg / .flbl / .input blocks as public/quadern.html, with one addition:
// labels are linked to their field (for/id). The app's labels aren't linked yet.
const EMAIL = `<div class="fg">
  <label class="flbl" for="login-email">Correu electrònic</label>
  <input class="input" id="login-email" type="email" placeholder="nom@centre.cat">
</div>`;
const SELECT = `<div class="fg">
  <label class="flbl" for="inf-curs-sel">Curs</label>
  <select class="input" id="inf-curs-sel">
    <option value="">— Selecciona un curs —</option>
    <option selected>3r A</option>
    <option>3r B</option>
  </select>
</div>`;
const TEXTAREA = `<div class="fg">
  <label class="flbl" for="pop-miss-text">Comentari de l'alumne</label>
  <textarea class="input" id="pop-miss-text" rows="3" placeholder="Afegeix un comentari general..."></textarea>
</div>`;

export default {
  title: 'Components/Form field',
};

export const Fields = {
  parameters: source(EMAIL, SELECT, TEXTAREA),
  render: () => (
    <div className="sj-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(220px, 300px))', alignItems: 'start' }}>
      <Html html={EMAIL} />
      <Html html={SELECT} />
      <Html html={TEXTAREA} />
    </div>
  ),
};

const field = (id, label, attrs, cls = 'input') =>
  `<div class="fg"><label class="flbl" for="${id}">${label}</label><input class="${cls}" id="${id}" ${attrs}></div>`;

export const States = {
  parameters: {
    pseudo: { focus: ['.is-focus'] },
    ...source(field('reg-user-nom', 'Nom i cognoms', 'value="Anna Garcia Puig"')),
  },
  render: () => (
    <div className="sj-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(200px, 260px))', alignItems: 'start' }}>
      <Label>Empty</Label>
      <Label>Filled</Label>
      <Label>Focus</Label>
      <Html html={field('st-empty', 'Nom i cognoms', 'placeholder="Ex: Anna Garcia Puig"')} />
      <Html html={field('st-filled', 'Nom i cognoms', 'value="Anna Garcia Puig"')} />
      <Html html={field('st-focus', 'Nom i cognoms', 'value="Anna Garcia"', 'input is-focus')} />
    </div>
  ),
};
