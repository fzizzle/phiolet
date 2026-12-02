// Writes the `css` field of the five T3 Code themes in t3code/.
//
// A T3 Code theme has colour roles for the app, but none for links or for the syntax
// colours in chat code blocks. Its `css` field fills both gaps:
//
//   1. Links and file chips take their colours from CSS variables, which are set here.
//   2. Chat code blocks are highlighted by Shiki with the built-in "Pierre Dark" theme,
//      which writes each token's colour as an inline style. The rules below match those
//      inline colours and replace them with Phiolet's.
//
// Both parts depend on T3 Code's internal names and colours, so an app update can break them.
// The other fields of the theme files are edited by hand and are left alone.

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { VARIANTS, palette } from './palette.mjs';

const dir = fileURLToPath(new URL('../t3code/', import.meta.url));

/** Colours of links and of the chips for files, threads, terminals and so on. */
function linkCss(p) {
  const chips = {
    mention: p.fn, file: p.fn,
    image: p.kw, citation: p.kw,
    thread: p.type, terminal: p.type, environment: p.type,
    video: p.str, element: p.str, 'preview-annotation': p.str, model: p.str,
  };
  const vars = [`--info-foreground: ${p.kw} !important;`,
    ...Object.entries(chips).map(([kind, colour]) => `--context-chip-${kind}: ${colour} !important;`)];
  return `:root.dark { ${vars.join(' ')} } `
    + '.dark .chat-markdown-file-link > :is(svg, img) { filter: grayscale(1) sepia(1) hue-rotate(206deg) saturate(.8); }';
}

// Pierre Dark's token colours, named after what they mostly colour.
const PIERRE = {
  comment: '#737373',
  string: '#5ecc71',
  escape: '#61d5c0',
  regexp: '#64d1db',
  number: '#68cdf2',      // numbers, true, false, None
  constant: '#ffd452',    // constants, shell options, CSS values; parameters in Python
  decorator: '#69b1ff',
  keyword: '#ff678d',
  storage: '#d568ea',     // types and classes, and the keywords def, class, const, function
  func: '#9d6afb',
  variable: '#ffa359',    // variables and properties
  special: '#ffab16',     // self and this, modules, names declared with const
  parameter: '#a3a3a3',
  punctuation: '#636363',
  operator: '#08c0ef',    // operators; built-in types in Python; property names in CSS
  tag: '#ff855e',         // tags, headings, JSON keys, removed lines in a diff
  attribute: '#60d199',   // attributes, CSS class selectors
  plain: '#fafafa',
};

const rgb = (hex) => `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`;

/**
 * One rule that recolours the tokens of the given Pierre colours. A token's style reads
 * `color:#FFA359` when the block was rendered from HTML and `color: rgb(255, 163, 89)` when
 * it was rendered while streaming, so the selector matches both.
 */
function recolour(names, colour, { italic = false, langs = [] } = {}) {
  const tokens = names.map((n) => `[style*="${PIERRE[n]}" i],[style*="${rgb(PIERRE[n])}"]`).join(',');
  const scope = langs.length ? `.chat-markdown-codeblock:is(${langs.map((l) => `[data-language="${l}" i]`).join(',')}) ` : '';
  return `${scope}.chat-markdown-shiki span:is(${tokens}) { color: ${colour} !important;${italic ? ' font-style: italic !important;' : ''} }`;
}

/** Phiolet's syntax colours for chat code blocks. */
function codeCss(p) {
  return [
    recolour(['comment'], p.comment, { italic: true }),
    recolour(['string'], p.str),
    recolour(['number', 'constant', 'decorator'], p.num),
    recolour(['keyword'], p.kw, { italic: true }),
    recolour(['tag'], p.kw),
    recolour(['func'], p.fn),
    recolour(['storage', 'attribute', 'escape', 'regexp'], p.type),
    recolour(['variable', 'special', 'plain'], p.fg),
    recolour(['parameter'], p.fg, { italic: true }),
    recolour(['punctuation', 'operator'], p.punct),
    // Where one Pierre colour means something else in a language, that language gets its own rule.
    recolour(['special', 'constant'], p.fg, { italic: true, langs: ['python', 'py'] }), // self, parameters
    recolour(['operator'], p.num, { langs: ['json', 'jsonc', 'json5'] }),               // null
    recolour(['operator'], p.kw, { langs: ['css', 'scss', 'less'] }),                   // property names
    recolour(['attribute'], p.fn, { langs: ['css', 'scss', 'less'] }),                  // class selectors
    recolour(['tag'], p.err, { langs: ['diff', 'patch'] }),
    recolour(['string'], p.add, { langs: ['diff', 'patch'] }),
    recolour(['func'], p.mod, { langs: ['diff', 'patch'] }),
  ].join(' ');
}

export const t3Css = (p) => `${linkCss(p)} ${codeCss(p)}`;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const v of VARIANTS) {
    const file = `${dir}${v.id}.json`;
    const theme = JSON.parse(readFileSync(file, 'utf8'));
    theme.css = t3Css(palette(v));
    writeFileSync(file, JSON.stringify(theme, null, 2) + '\n');
    console.log(`t3code/${v.id}.json  css ${theme.css.length} characters`);
  }
}
