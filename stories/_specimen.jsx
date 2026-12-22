// Helpers for specimen sheets.
//
// The app builds its UI as HTML strings (public/quadern.js), so stories do the
// same: each piece is an HTML string that is both rendered and shown as the
// copyable source. What you see and what you copy can't drift apart.

/** Render an HTML string as-is. `display: contents` keeps grid layouts intact. */
export function Html({ html }) {
  return <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: html }} />;
}

/** Docs source parameter for a list of HTML snippets. */
export function source(...snippets) {
  return { docs: { source: { code: snippets.flat().join('\n'), language: 'html' } } };
}

/** Uppercase column / row label used on specimen sheets. */
export function Label({ children }) {
  return <span className="sj-label">{children}</span>;
}
