// The real stylesheet the app injects at runtime — imported, never copied.
import '../app/tokens.css';
import '../public/quadern.css';
import './preview.css';
import theme from './theme';

/** @type { import('@storybook/react-vite').Preview } */
const preview = {
  parameters: {
    layout: 'padded',
    controls: { disable: true },
    actions: { disable: true },
    backgrounds: { disable: true },
    docs: {
      theme,
      canvas: { sourceState: 'shown' },
      codePanel: true,
    },
    a11y: {
      // Any WCAG violation fails the story. Known, documented exceptions
      // opt out per story with a11y.test = 'todo' and say why.
      test: 'error',
    },
    options: {
      storySort: {
        order: ['Foundations', ['Introduction', 'Design tokens', 'Colour audit', 'Palette proposal'], 'Components'],
      },
    },
  },
};

export default preview;
