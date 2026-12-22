import { create } from 'storybook/theming';

// SeJus brand (app/docs/Brand.md + public/quadern.css): warm cream paper,
// terracotta accent, thin borders, Fraunces for headings, Karla for body.
export default create({
  base: 'light',
  brandTitle:
    '<span style="display:inline-flex;align-items:center;gap:8px;font-family:Fraunces,serif;font-size:22px;font-weight:500;color:#262220">' +
    '<span style="width:9px;height:9px;border-radius:50%;background:#B5562F;display:inline-block"></span>SeJus' +
    '<span style="font-family:Karla,sans-serif;font-size:11px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:#6E665E;margin-left:2px">UI</span></span>',
  brandUrl: 'https://sejusedu.com',
  brandTarget: '_blank',

  colorPrimary: '#B5562F',
  colorSecondary: '#B5562F',

  appBg: '#F6F2EA',
  appContentBg: '#FFFFFF',
  appPreviewBg: '#FFFFFF',
  appBorderColor: '#E4DCCE',
  appBorderRadius: 8,

  fontBase: "'Karla', sans-serif",
  fontCode: "ui-monospace, 'SFMono-Regular', Menlo, monospace",

  textColor: '#262220',
  textInverseColor: '#F6F2EA',
  textMutedColor: '#6E665E',

  barTextColor: '#6E665E',
  barSelectedColor: '#B5562F',
  barHoverColor: '#B5562F',
  barBg: '#FFFFFF',

  buttonBg: '#FFFFFF',
  buttonBorder: '#E4DCCE',
  booleanBg: '#F6F2EA',
  booleanSelectedBg: '#FFFFFF',

  inputBg: '#FFFFFF',
  inputBorder: '#E4DCCE',
  inputTextColor: '#262220',
  inputBorderRadius: 8,
});
