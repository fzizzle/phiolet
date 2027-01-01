// Generates the Obsidian theme (obsidian/Phiolet/), its licence file, the snippet for Phiolet Day Haze
// and the values of the dark levels in obsidian/README.md.
//
// One theme holds all seven levels. How theme.css is built:
//   1. the settings block that the Style Settings plugin reads
//   2. the dark levels: seven background colours each, the only values that differ between them
//   3. the text and code colours of the dark levels, and every colour of each light theme
//   4. the mapping of all these to Obsidian's own variables, shared by dark and light
//   5. the variables that need a different role in dark and in light
//   6. rules for what Obsidian gives no variable for, first shared and then for light only

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PROJECT, ROOT, THEMES, write } from './common.mjs';
import { alpha, mix, oklch } from './palette.mjs';
import { washes } from './vscode.mjs';

// `--callout-*` and `--canvas-color` hold plain colours since Obsidian 1.13. Before that they were
// RGB triplets, so callouts would lose their colour in an older version.
const MIN_APP_VERSION = '1.13.0';

/** The class that Style Settings puts on <body> for each level, and the default of each mode. */
const LEVEL_CLASS = {
  'phiolet-deep': 'phiolet-dark-deep',
  'phiolet-between': 'phiolet-dark-between',
  'phiolet': 'phiolet-dark-default',
  'phiolet-light': 'phiolet-dark-light',
  'phiolet-lighter': 'phiolet-dark-lighter',
  'phiolet-day': 'phiolet-light-day',
  'phiolet-day-haze': 'phiolet-light-haze',
};
const DEFAULTS = { dark: 'phiolet', light: 'phiolet-day' };

const LEVELS = THEMES.map((t) => ({
  ...t,
  cls: LEVEL_CLASS[t.id],
  mode: `.theme-${t.appearance}`,
  isDefault: DEFAULTS[t.appearance] === t.id,
}));

const MODES = {
  dark: LEVELS.find((l) => l.id === DEFAULTS.dark).p,
  light: LEVELS.find((l) => l.id === DEFAULTS.light).p,
};

/** The seven values that make a level. Everything else is derived from them or shared by the mode. */
const levelTokens = (p) => ({
  side: p.side,
  bg: p.bg,
  hover: p.hover,
  hi: p.hi,
  active: p.active,
  border: p.border,
  sel: p.selSoft ?? p.sel, // in light only for rows. Selected text has its own colour, `picked`
});

/** The colours shared by the dark levels. */
function darkTokens(p) {
  const lighter = (colour, t) => mix(colour, '#ffffff', t); // for hover
  return {
    fg: p.fg,
    muted: p.muted,
    // Obsidian uses faint text for things people read, such as counts and group titles, so it needs
    // more contrast than `dim` has.
    faint: mix(p.dim, p.muted, 0.5),
    dim: p.dim,
    comment: p.comment,
    punct: p.punct,

    title: p.title,
    'title-hover': lighter(p.title, 0.35),
    'title-strong': lighter(p.title, 0.5),
    link: p.kw,
    'link-hover': lighter(p.kw, 0.35),
    tag: p.str,
    'tag-hover': lighter(p.str, 0.35),

    kw: p.kw,
    fn: p.fn,
    str: p.str,
    type: p.type,
    num: p.num,

    focus: p.focus,
    mark: alpha(p.title, 0.28),
    'on-accent': 'var(--phiolet-side)',

    err: p.err,
    'err-hover': lighter(p.err, 0.25),
    warn: p.warn,
    'warn-hover': lighter(p.warn, 0.25),
    add: p.add,
    // Only for things that a user marks as "orange". The palette has no orange of its own.
    orange: mix(p.err, p.warn, 0.5),
  };
}

/** Every colour of one light theme, besides its level values. */
function lightTokens(t) {
  const { p } = t;
  const deeper = (colour, amount) => mix(colour, p.fg, amount); // for hover, towards the text
  const { added, removed, incoming, match } = washes(t);
  // The tints that washes() has no colour for. Like washes(), they are paler on Haze than its page asks for.
  const tint = (chroma, hue, lower) => oklch(Math.max(t.L, 0.94) - lower, chroma, hue);
  return {
    // surfaces, from the palette: lighter means open, current or on top
    pop: p.pop,
    line: p.line,
    open: p.open,
    bar: p.bar,
    edge: p.edge,
    'field-edge': p.fieldEdge,
    // The graph view rounds the colour of its lines to steps of 32 per channel. `edge` comes out
    // pink there on Day, and this one stays violet on both.
    'graph-line': mix(p.edge, p.box, 0.25),
    control: p.control.fill,
    'control-hover': p.control.hover,
    box: p.box,
    node: oklch(0.615 - t.ink, 0.15, 288), // notes in the graph: as deep as `box`, but livelier
    night: mix(p.sel, p.fg, 0.5), // tooltips and notices: a violet near-black under white text
    veil: alpha(mix(p.side, p.accent, 0.22), 0.72), // over the window, behind a popup

    fg: p.fg,
    label: p.label,
    muted: mix(p.label, p.muted, 0.5),
    faint: p.muted, // Obsidian uses faint text for things people read, such as counts
    dim: p.dim,
    comment: p.comment,
    punct: p.punct,

    title: p.title,
    'title-hover': p.titleHover,
    'button-hover': p.buttonHover,
    'title-strong': deeper(p.title, 0.35),
    'title-small': p.kwSmall, // small purple text on the sidebar
    'title-row': p.kwRow, // purple text on a lavender row
    link: p.fn,
    'link-hover': deeper(p.fn, 0.3),
    tag: p.str,
    'tag-hover': deeper(p.str, 0.3),
    pill: p.word,

    kw: p.kw,
    fn: p.fn,
    str: p.str,
    type: p.type,
    num: p.num,
    inline: p.inline,

    focus: p.focus,
    'on-accent': p.onDark,

    picked: p.selVeil, // selected text: see-through, the text keeps its colours

    // text on these is white
    mark: MODES.light.accent, // highlighted text: the purple of Day in both, because that of Haze is too close to a selection
    'mark-orange': oklch(0.56, 0.155, 50),
    'mark-yellow': oklch(0.565, 0.122, 82), // about the brightest amber that carries white text
    // the line below highlighted text, in the clear colour that white text cannot have behind it
    stroke: oklch(0.74, 0.125, 290),
    'stroke-red': oklch(0.7, 0.16, 36),
    'stroke-orange': oklch(0.78, 0.155, 62),
    'stroke-yellow': oklch(0.85, 0.16, 92),
    'stroke-green': oklch(0.76, 0.14, 152),
    'stroke-blue': oklch(0.76, 0.11, 245),
    find: p.find,
    'find-current': p.findCur,
    'find-ring': p.findRing,
    'find-soft': match.word, // where the text keeps its colours

    err: p.err,
    'err-hover': deeper(p.err, 0.15),
    warn: p.warn,
    'warn-hover': deeper(p.warn, 0.15),
    'warn-mark': p.warnMark, // for icons, too pale for text
    add: p.add,
    // Only for things that a user marks as "orange". The palette has no orange of its own.
    orange: oklch(0.525, 0.15, 48),

    // Tints under text. Those of blue, teal and green are mixed with the page to be calm. The three
    // warm ones are not, because amber turns gray and red turns pink where they fade into violet. They
    // are three clear steps from yellow to brick.
    'tint-violet': tint(0.04, 292, 0.018 + t.ink / 2),
    'tint-indigo': tint(0.045, 272, 0.034 + t.ink / 5),
    'tint-blue': mix(p.bg, incoming.line, 0.7),
    'tint-teal': mix(p.bg, match.line, 0.6),
    'tint-green': mix(p.bg, added.line, 0.7),
    'tint-amber': tint(0.042, 94, 0),
    'tint-orange': tint(0.058, 70, 0.03),
    'tint-red': tint(0.034, 42, 0.028),
    'tint-quote': tint(0.02, 294, -0.011), // lighter than the page, like paper

    // changed lines in a diff, the same as in VS Code
    'line-added': added.line,
    'line-removed': removed.line,
  };
}

const rgbTriplet = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ');

function hsl(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const l = (max + min) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  const h = d === 0 ? 0 : max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: Math.round(h * 60), s: Math.round(s * 100), l: Math.round(l * 100) };
}

/** `--phiolet-name: value;` lines, indented. */
const tokens = (values, indent = '  ') => Object.entries(values).map(([k, v]) => `${indent}--phiolet-${k}: ${v};`).join('\n');

/** The colour of shadows in light: a deep violet. */
const SHADOW = (opacity) => `rgba(50, 40, 122, ${opacity})`;

/** A token at some opacity. */
const fade = (name, percent) => `color-mix(in srgb, var(--phiolet-${name}) ${percent}%, transparent)`;

/** The bright line around the current search match in light, and its glow. */
const RING = (spread) => `0 0 0 ${spread} var(--phiolet-find-ring), 0 0 5px ${spread} ${fade('find-ring', 70)}`;

function settingsBlock() {
  const select = (id, title, description, mode) => {
    const levels = LEVELS.filter((l) => l.appearance === mode);
    return [
      '  -',
      `    id: ${id}`,
      `    title: ${title}`,
      `    description: ${description}`,
      '    type: class-select',
      '    allowEmpty: false',
      `    default: ${levels.find((l) => l.isDefault).cls}`,
      '    options:',
      ...levels.flatMap((l) => [
        '      -',
        `        label: ${l.appearance === 'light' ? l.name.replace('Phiolet ', '') : l.short}`,
        `        value: ${l.cls}`,
      ]),
    ].join('\n');
  };
  return `/* @settings

name: Phiolet
id: phiolet
settings:
${select('phiolet-dark-level', 'Dark background', 'How dark the background is when the base color scheme is dark. Text and accent colors do not change.', 'dark')}
${select('phiolet-light-level', 'Light background', 'Which light theme is used when the base color scheme is light.', 'light')}

*/`;
}

function levelRules() {
  // The default of each mode also applies without the class, so the theme works without Style Settings.
  return LEVELS.map((l) => {
    const selector = l.isDefault ? `${l.mode},\n${l.mode}.${l.cls}` : `${l.mode}.${l.cls}`;
    const text = l.appearance === 'light' ? `\n${lightColours(l)}` : '';
    return `/* ${l.name} */\n${selector} {\n${tokens(levelTokens(l.p))}${text}\n}`;
  }).join('\n\n');
}

/** The declarations with the text colours of one light theme. */
function lightColours(l) {
  const t = lightTokens(l);
  return `${tokens(t)}\n${numberVariables(l.p, t)}`;
}

/** Values that have to be written as numbers, because Obsidian or a plugin takes them apart. */
function numberVariables(p, t) {
  const accent = hsl(p.accent);
  return `  --accent-h: ${accent.h};
  --accent-s: ${accent.s}%;
  --accent-l: ${accent.l}%;
  --color-accent-hsl: ${accent.h}, ${accent.s}%, ${accent.l}%;
  --color-red-rgb: ${rgbTriplet(t.err)};
  --color-orange-rgb: ${rgbTriplet(t.orange)};
  --color-yellow-rgb: ${rgbTriplet(t.warn)};
  --color-green-rgb: ${rgbTriplet(t.add)};
  --color-cyan-rgb: ${rgbTriplet(t.type)};
  --color-blue-rgb: ${rgbTriplet(t.link)};
  --color-purple-rgb: ${rgbTriplet(t.title)};
  --color-pink-rgb: ${rgbTriplet(t['title-hover'])};
  --background-modifier-error-rgb: ${rgbTriplet(t.err)};
  --background-modifier-success-rgb: ${rgbTriplet(t.add)};`;
}

const MAPPING = `.theme-dark,
.theme-light {
  /* Base scale. The two ends of it differ between dark and light and follow further down. */
  --color-base-05: var(--phiolet-bg);
  --color-base-30: var(--phiolet-border);
  --color-base-35: color-mix(in srgb, var(--phiolet-border) 75%, var(--phiolet-muted));
  --color-base-40: color-mix(in srgb, var(--phiolet-border) 50%, var(--phiolet-muted));
  --color-base-50: var(--phiolet-dim);
  --color-base-60: var(--phiolet-faint);
  --color-base-70: var(--phiolet-muted);
  --color-base-100: var(--phiolet-fg);

  /* Backgrounds: the note, and the darker frame around it */
  --background-primary: var(--phiolet-bg);
  --background-primary-alt: var(--phiolet-side);
  --background-secondary: var(--phiolet-side);
  --background-secondary-alt: var(--phiolet-hi);
  --background-modifier-hover: var(--phiolet-hover);
  --background-modifier-active-hover: var(--phiolet-active);
  --background-modifier-border: var(--phiolet-border);
  --background-modifier-border-hover: color-mix(in srgb, var(--phiolet-border) 75%, var(--phiolet-muted));
  --background-modifier-border-focus: var(--phiolet-focus);
  --background-modifier-cover: ${fade('side', 70)};

  /* Ribbon, tabs, title bar, status bar and dividers */
  --ribbon-background: var(--phiolet-side);
  --ribbon-background-collapsed: var(--phiolet-side);
  --tab-container-background: var(--phiolet-side);
  --sidebar-tab-container-background: var(--phiolet-side);
  --tab-background-active: var(--phiolet-bg);
  --tab-inner-background-hover: var(--phiolet-hover);
  --tab-outline-color: var(--phiolet-border);
  --tab-divider-color: var(--phiolet-border);
  --tab-text-color: var(--phiolet-muted);
  --tab-text-color-active: var(--phiolet-muted);
  --tab-text-color-focused: var(--phiolet-muted);
  --tab-text-color-focused-active: var(--phiolet-muted);
  --titlebar-background: var(--phiolet-side);
  --titlebar-background-focused: var(--phiolet-side);
  --titlebar-border-color: var(--phiolet-border);
  --titlebar-text-color: var(--phiolet-muted);
  --titlebar-text-color-focused: var(--phiolet-fg);
  --status-bar-background: var(--phiolet-side);
  --status-bar-border-color: var(--phiolet-border);
  --status-bar-text-color: var(--phiolet-muted);
  --file-header-background: var(--phiolet-bg);
  --file-header-background-focused: var(--phiolet-bg);
  --divider-color: var(--phiolet-border);
  --divider-color-hover: var(--phiolet-title);

  /* Sidebar rows. The text and background of the active row follow further down. */
  --nav-item-color: var(--phiolet-muted);
  --nav-item-color-hover: var(--phiolet-fg);
  --nav-item-background-hover: var(--phiolet-hover);
  --collapse-icon-color: var(--phiolet-dim);
  --collapse-icon-color-collapsed: var(--phiolet-title);
  --indentation-guide-color: ${fade('border', 70)};
  --indentation-guide-color-active: ${fade('muted', 50)};
  --drag-ghost-background: ${fade('side', 90)};
  --drag-ghost-text-color: var(--phiolet-fg);

  /* Modals, settings and small labels */
  --modal-background: var(--phiolet-bg);
  --modal-sidebar-background: var(--phiolet-side);
  --modal-border-color: var(--phiolet-border);
  --settings-background: var(--phiolet-bg);
  --setting-items-border-color: var(--phiolet-border);
  --setting-items-divider-color: var(--phiolet-border);
  --menu-border-color: var(--phiolet-border);
  --prompt-border-color: var(--phiolet-border);
  --hotkey-background: var(--phiolet-hi);
  --flair-background: var(--phiolet-hi);
  --flair-color: var(--phiolet-fg);

  /* Text, selection, highlights, caret and icons */
  --text-normal: var(--phiolet-fg);
  --text-muted: var(--phiolet-muted);
  --text-faint: var(--phiolet-faint);
  --text-on-accent: var(--phiolet-on-accent);

  /* Obsidian switches buttons to the inverted colour when the user's accent colour is pale.
     Phiolet keeps its own accent, so both have to be readable on it. */
  --text-on-accent-inverted: var(--phiolet-on-accent);
  --text-selection: var(--phiolet-sel);
  --text-highlight-bg: var(--phiolet-mark);
  --highlight-background: var(--phiolet-mark);
  --caret-color: var(--phiolet-title);
  --icon-color: var(--phiolet-muted);
  --icon-color-hover: var(--phiolet-fg);
  --icon-color-active: var(--phiolet-title);
  --icon-color-focused: var(--phiolet-title);

  /* Accent, buttons, toggles, checkboxes and sliders */
  --color-accent: var(--phiolet-title);
  --color-accent-1: var(--phiolet-title-hover);
  --color-accent-2: var(--phiolet-title-strong);
  --interactive-accent: var(--phiolet-title);
  --interactive-accent-hover: var(--phiolet-title-hover);
  --checkbox-color: var(--phiolet-title);
  --checkbox-color-hover: var(--phiolet-title-hover);
  --checkbox-marker-color: var(--phiolet-on-accent);
  --checkbox-border-color: var(--phiolet-muted);
  --checkbox-border-color-hover: var(--phiolet-fg);
  --slider-track-background: var(--phiolet-border);
  --slider-fill-background: var(--phiolet-title);
  --stepper-divider-color: var(--phiolet-border);

  /* Links */
  --text-accent: var(--phiolet-title);
  --text-accent-hover: var(--phiolet-title-hover);
  --link-color: var(--phiolet-link);
  --link-color-hover: var(--phiolet-link-hover);
  --link-external-color: var(--phiolet-link);
  --link-external-color-hover: var(--phiolet-link-hover);

  /* A link to a note that does not exist is grayer. Obsidian fades it instead, which takes too
     much contrast on callouts and coloured cards. */
  --link-unresolved-color: color-mix(in srgb, var(--phiolet-link), var(--phiolet-faint));
  --link-unresolved-opacity: 1;
  --link-unresolved-decoration-color: ${fade('link', 35)};

  /* Headings. Only the two smallest levels fade towards the gray of comments. */
  --inline-title-color: var(--phiolet-title);
  --h1-color: var(--phiolet-title);
  --h2-color: var(--phiolet-title);
  --h3-color: var(--phiolet-title);
  --h4-color: var(--phiolet-title);
  --h5-color: color-mix(in srgb, var(--phiolet-title), var(--phiolet-muted));
  --h6-color: var(--phiolet-comment);

  /* Named colours. A user picks these by name for canvas cards and highlights, so each keeps
     its hue. Pink is a second purple, because the palette has no pink. */
  --color-red: var(--phiolet-err);
  --color-orange: var(--phiolet-orange);
  --color-yellow: var(--phiolet-warn);
  --color-green: var(--phiolet-add);
  --color-cyan: var(--phiolet-type);
  --color-blue: var(--phiolet-link);
  --color-purple: var(--phiolet-title);
  --color-pink: var(--phiolet-title-hover);

  /* Callouts. Amber is for warnings only, so questions do not use it. */
  --callout-default: var(--phiolet-title);
  --callout-example: var(--phiolet-str);
  --callout-important: var(--phiolet-str);
  --callout-question: var(--phiolet-type);
  --callout-warning: var(--phiolet-warn);
  --callout-quote: var(--phiolet-muted);

  /* Canvas */
  --canvas-background: var(--phiolet-bg);
  --canvas-dot-pattern: var(--phiolet-border);

  /* Diagrams and Sync avatars use colours as categories. Obsidian's defaults include the
     status colours, so these are the code colours instead. */
  --mermaid-line-color: var(--phiolet-muted);
  --mermaid-color-1: var(--phiolet-link);
  --mermaid-color-2: var(--phiolet-title);
  --mermaid-color-3: var(--phiolet-num);
  --mermaid-color-4: var(--phiolet-str);
  --mermaid-color-5: var(--phiolet-type);
  --mermaid-color-6: var(--phiolet-focus);
  --mermaid-color-7: var(--phiolet-faint);
  --mermaid-color-8: var(--phiolet-title-strong);
  --sync-avatar-color-1: var(--phiolet-link);
  --sync-avatar-color-2: var(--phiolet-title);
  --sync-avatar-color-3: var(--phiolet-num);
  --sync-avatar-color-4: var(--phiolet-str);
  --sync-avatar-color-5: var(--phiolet-type);
  --sync-avatar-color-6: var(--phiolet-focus);
  --sync-avatar-color-7: var(--phiolet-faint);
  --sync-avatar-color-8: var(--phiolet-title-strong);

  /* Code. "Property" also covers variables and parameters, which are plain text here, and
     "important" covers regular expressions. */
  --code-border-color: var(--phiolet-border);
  --code-bracket-background: ${fade('focus', 30)};
  --code-normal: var(--phiolet-fg);
  --code-comment: var(--phiolet-comment);
  --code-function: var(--phiolet-fn);
  --code-keyword: var(--phiolet-kw);
  --code-string: var(--phiolet-str);
  --code-value: var(--phiolet-num);
  --code-operator: var(--phiolet-punct);
  --code-punctuation: var(--phiolet-punct);
  --code-tag: var(--phiolet-kw);
  --code-property: var(--phiolet-fg);
  --code-important: var(--phiolet-type);

  /* Tags, lists, blockquotes, rules and tables */
  --tag-color: var(--phiolet-tag);
  --tag-color-hover: var(--phiolet-tag-hover);
  --tag-background-hover: ${fade('tag', 24)};
  --tag-border-color: ${fade('tag', 25)};
  --tag-border-color-hover: ${fade('tag', 40)};
  --list-marker-color: var(--phiolet-title);
  --list-marker-color-hover: var(--phiolet-title-hover);
  --list-marker-color-collapsed: var(--phiolet-title-hover);
  --blockquote-border-color: var(--phiolet-str);
  --hr-color: var(--phiolet-border);
  --table-border-color: var(--phiolet-border);
  --table-header-background: var(--phiolet-side);
  --table-header-background-hover: var(--phiolet-hover);
  --table-header-color: var(--phiolet-fg);
  --table-row-background-hover: var(--phiolet-hover);
  --table-selection: ${fade('sel', 60)};
  --table-selection-border-color: var(--phiolet-title);
  --bases-table-header-background: var(--phiolet-side);
  --bases-table-header-background-hover: var(--phiolet-hover);
  --bases-table-group-background: var(--phiolet-side);

  /* Status */
  --text-error: var(--phiolet-err);
  --text-warning: var(--phiolet-warn);
  --text-success: var(--phiolet-add);
  --background-modifier-error: var(--phiolet-err);
  --background-modifier-error-hover: var(--phiolet-err-hover);
  --background-modifier-warning: var(--phiolet-warn);
  --background-modifier-warning-hover: var(--phiolet-warn-hover);
  --background-modifier-success: var(--phiolet-add);

  /* Graph view */
  --graph-text: var(--phiolet-fg);
  --graph-line: var(--phiolet-border);
  --graph-node: var(--phiolet-muted);
  --graph-node-focused: var(--phiolet-title);
  --graph-node-tag: var(--phiolet-str);
  --graph-node-unresolved: var(--phiolet-dim);
  --graph-node-attachment: var(--phiolet-link);

  /* Scrollbars */
  --scrollbar-bg: transparent;
  --scrollbar-thumb-bg: ${fade('muted', 20)};
  --scrollbar-active-thumb-bg: ${fade('muted', 35)};
}`;

const DARK_ROLES = `/* Dark only: panels are darker than the note, controls are lighter, and the active row is purple. */
.theme-dark {
  --color-base-00: var(--phiolet-side);
  --color-base-10: var(--phiolet-hover);
  --color-base-20: var(--phiolet-hi);
  --color-base-25: var(--phiolet-active);
  --background-modifier-form-field: var(--phiolet-side);
  --background-modifier-form-field-hover: var(--phiolet-hover);
  --interactive-normal: var(--phiolet-hi);
  --interactive-hover: var(--phiolet-active);
  --setting-items-background: var(--phiolet-side);
  --menu-background: var(--phiolet-side);
  --prompt-background: var(--phiolet-side);
  --suggestion-background: var(--phiolet-side);
  --slider-thumb-background: var(--phiolet-fg);
  --slider-thumb-background-hover: var(--phiolet-fg);
  --nav-item-color-active: var(--phiolet-title);
  --nav-item-color-selected: var(--phiolet-title);
  --nav-item-color-highlighted: var(--phiolet-title);
  --nav-item-background-active: var(--phiolet-hi);
  --nav-item-background-selected: var(--phiolet-active);
  --tab-text-color-focused-highlighted: var(--phiolet-title);
  --tab-text-color-focused-active-current: var(--phiolet-title);

  /* The arrow of a tooltip takes its colour from the first of these three. */
  --background-modifier-message: var(--phiolet-hi);
  --tooltip-background: var(--phiolet-hi);
  --tooltip-color: var(--phiolet-fg);
  --notice-background: var(--phiolet-hi);
  --notice-color: var(--phiolet-fg);
  --notice-border: 1px solid var(--phiolet-border);
  --code-background: var(--phiolet-side);
  --tag-background: ${fade('tag', 14)};
}`;

const LIGHT_ROLES = `/* Light only. The surfaces work as in the Phiolet editor themes: what is open, current or on top is
   lighter than what is around it, and what is picked or under the pointer is lavender. */
.theme-light {
  --color-base-00: var(--phiolet-pop);
  --color-base-10: var(--phiolet-side);
  --color-base-20: var(--phiolet-hi);
  --color-base-25: var(--phiolet-hover);

  /* The open tab and the bar with the name of the note are one surface, with a violet line below it. */
  --tab-background-active: var(--phiolet-bar);
  --file-header-background: var(--phiolet-bar);
  --file-header-background-focused: var(--phiolet-bar);
  --file-header-border: 1px solid var(--phiolet-edge);
  --tab-text-color: var(--phiolet-label);
  --tab-text-color-active: var(--phiolet-label);
  --tab-text-color-focused: var(--phiolet-label);
  --tab-text-color-focused-active: var(--phiolet-label);
  --tab-text-color-focused-highlighted: var(--phiolet-fg);
  --tab-text-color-focused-active-current: var(--phiolet-fg);

  /* The open file has a lit row and a purple name. A selected row is lavender. */
  --nav-item-color: var(--phiolet-label);
  --nav-item-color-active: var(--phiolet-title-small);
  --nav-item-color-selected: var(--phiolet-fg);
  --nav-item-color-highlighted: var(--phiolet-title-row);
  --nav-item-background-active: var(--phiolet-open);
  --nav-item-background-selected: var(--phiolet-sel);
  --indentation-guide-color-active: ${fade('title', 50)};
  --collapse-icon-color: var(--phiolet-faint);

  /* A link to a note that does not exist has a dashed line. */
  --link-unresolved-decoration-style: dashed;
  --link-unresolved-decoration-color: ${fade('link', 70)};

  /* Popups, inputs and buttons */
  --background-modifier-cover: var(--phiolet-veil);
  --background-modifier-form-field: var(--phiolet-pop);
  --background-modifier-form-field-hover: var(--phiolet-pop);
  --interactive-normal: var(--phiolet-control);
  --interactive-hover: var(--phiolet-control-hover);
  --dropdown-background: var(--phiolet-pop);
  --dropdown-background-hover: var(--phiolet-line);
  --setting-items-background: var(--phiolet-pop);
  --setting-group-heading-color: var(--phiolet-title);
  --menu-background: var(--phiolet-pop);
  --prompt-background: var(--phiolet-pop);
  --suggestion-background: var(--phiolet-pop);
  --slider-thumb-background: var(--phiolet-pop);
  --slider-thumb-background-hover: var(--phiolet-pop);
  --flair-background: var(--phiolet-hi);
  --input-border-width-focus: 1.5px;

  /* Keep the brighter violet for controls. Text, including headings, has its own deeper violet. */
  --caret-color: var(--phiolet-focus);
  --icon-color-active: var(--phiolet-focus);
  --icon-color-focused: var(--phiolet-focus);
  --icon-color-hover: var(--phiolet-button-hover);
  --color-accent: var(--phiolet-focus);
  --color-accent-1: var(--phiolet-button-hover);
  --interactive-accent: var(--phiolet-focus);
  --interactive-accent-hover: var(--phiolet-button-hover);
  --checkbox-color: var(--phiolet-focus);
  --checkbox-color-hover: var(--phiolet-button-hover);
  --checkbox-border-color: var(--phiolet-box);
  --checkbox-border-color-hover: var(--phiolet-focus);
  --slider-fill-background: var(--phiolet-focus);
  --table-selection-border-color: var(--phiolet-focus);
  --graph-node-focused: var(--phiolet-focus);

  /* Shadows are violet, not black. */
  --background-modifier-box-shadow: ${SHADOW(0.16)};
  --input-shadow: inset 0 0 0 1px var(--phiolet-field-edge), 0 1px 2px ${SHADOW(0.08)};
  --input-shadow-hover: inset 0 0 0 1px var(--phiolet-faint), 0 1px 3px ${SHADOW(0.14)};
  --shadow-xs: 0 1px 6px ${SHADOW(0.05)}, 0 4px 24px ${SHADOW(0.1)};
  --shadow-s: 0 1px 2px ${SHADOW(0.06)}, 0 3px 8px ${SHADOW(0.08)}, 0 14px 30px ${SHADOW(0.12)};
  --shadow-l: 0 2px 8px ${SHADOW(0.1)}, 0 8px 26px ${SHADOW(0.15)}, 0 22px 60px ${SHADOW(0.18)};

  /* Selected text is pale and keeps its colours. Highlights and matches have white text. See also the
     rules for elements. */
  --text-selection: var(--phiolet-picked);
  --text-highlight-bg: var(--phiolet-mark);

  /* Tooltips and notices are dark, because Obsidian writes near-white text on some of them. */
  --background-modifier-message: var(--phiolet-night);
  --tooltip-background: var(--phiolet-night);
  --tooltip-color: var(--phiolet-on-accent);
  --notice-background: var(--phiolet-night);
  --notice-color: var(--phiolet-on-accent);

  --code-background: var(--phiolet-bar);
  --code-border-width: 1px;
  --tag-background: var(--phiolet-pill);
  --tag-background-hover: var(--phiolet-sel);
  --footnote-ref-background: var(--phiolet-pop);
  --table-header-background: var(--phiolet-hi);

  /* Callouts have a hairline in the colour of the icon. Blending would darken the code blocks
     inside a callout. */
  --callout-border-width: 1px;
  --callout-border-opacity: 0.35;
  --callout-blend-mode: normal;
  --callout-question: var(--phiolet-link);
  --callout-quote: color-mix(in srgb, var(--phiolet-title), var(--phiolet-muted));

  /* Notes in the graph are lilac dots, and the one under the pointer is purple. Obsidian draws a note
     that does not exist yet at half opacity, so it starts from a deeper purple. */
  --graph-node: var(--phiolet-node);
  --graph-node-unresolved: var(--phiolet-title-row);
  --graph-line: var(--phiolet-graph-line);

  --scrollbar-thumb-bg: ${fade('title', 22)};
  --scrollbar-active-thumb-bg: ${fade('title', 40)};
}`;

const MOBILE = `/* Phones and tablets. Obsidian sets these again in \`.is-mobile.theme-dark\`, which outranks
   \`.theme-dark\`: black for the lowest base colours, neutral grays for controls and a purple tag.
   Buttons have no edge there, so they are one step further from the card they sit on. */
.is-mobile.theme-dark {
  --color-base-00: var(--phiolet-side);
  --color-base-10: var(--phiolet-hover);
  --color-base-20: var(--phiolet-hi);
  --background-modifier-message: var(--phiolet-hi);
  --interactive-normal: var(--phiolet-active);
  --interactive-hover: var(--phiolet-border);
  --modal-border-color: var(--phiolet-border);
  --setting-items-background: var(--phiolet-hover);
  --setting-items-divider-color: var(--phiolet-border);
  --menu-divider-color: var(--background-modifier-border-hover);
  --tag-background: ${fade('tag', 14)};
}

.is-mobile.theme-light {
  --interactive-normal: var(--phiolet-control);
  --interactive-hover: var(--phiolet-control-hover);
}`;

const print = (light) => `/* Obsidian exports a PDF in light mode and prints the background of the note. Paper stays white, and
   code takes the tint of the note to stand apart from it. */
@media print {
  .theme-light {
    --background-primary: ${light.onDark};
    --code-background: var(--phiolet-bg);
  }
}

/* Obsidian makes highlighted text black in a PDF, which is hard to read on the purple. */
.theme-light .print .markdown-preview-view mark {
  color: var(--phiolet-on-accent);
}`;

const elementRules = ({ light }) => `/* Obsidian sets the default canvas colour on \`body.theme-dark\`, so a plain \`.theme-dark\` loses. */
body.theme-dark,
body.theme-light {
  --canvas-color: var(--phiolet-dim);
}

/* Most rules below set a variable on the element itself. That needs no strong selector, because
   Obsidian's own rule for the element then reads the new value. */

/* Inline code is purple on a pill. A code block has the colour of the frame, which is too close
   to the note for a small pill. */
.markdown-rendered :not(pre) > code,
.cm-s-obsidian span.cm-inline-code:not(.cm-hmd-indented-code) {
  --code-normal: var(--phiolet-fn);
  --code-background: var(--phiolet-hi);
}

/* Links and tags in highlighted text read as plain text, without a second tint on the highlight.
   Obsidian does that for links to existing notes only. */
.cm-highlight,
.markdown-rendered mark {
  --link-unresolved-color: var(--phiolet-fg);
  --link-external-color: var(--phiolet-fg);
}

.markdown-rendered mark .tag {
  --tag-color: var(--phiolet-fg);
  --tag-color-hover: var(--phiolet-fg);
  --tag-background: transparent;
  --tag-background-hover: transparent;
}

/* In the editor every word carries its own piece of the highlight, so the tag has to fit in. */
.cm-highlight.cm-hashtag {
  --tag-size: 1em;
  --tag-padding-x: 0;
  --tag-padding-y: 0;
  --tag-radius: 0;
}

/* The editor gives every word of a quote the colour of the quote, also the tags */
.cm-quote.cm-hashtag {
  --blockquote-color: var(--tag-color);
}

/* On a tinted surface a tag takes some of the note's background, because one tint on another
   leaves too little contrast. */
.callout,
.canvas-node.is-themed {
  --tag-background: ${fade('bg', 50)};
}

/* The label of a canvas group with a colour of the user's own. Obsidian measures that colour and
   marks the label as needing light or dark text. The six named colours need no rule, because
   the text for the accent is readable on all of them. */
.mod-canvas-color-custom .canvas-group-label.mod-foreground-light {
  --text-on-accent: ${light.onDark};
}

.mod-canvas-color-custom .canvas-group-label.mod-foreground-dark {
  --text-on-accent-inverted: ${light.fg};
}

/* Controls that the browser draws itself, such as a <progress> bar in a note */
body {
  accent-color: var(--interactive-accent);
}

/* The thumb of a switch that is on, and the icon of the window's close button on red */
.checkbox-container {
  --toggle-thumb-color: ${light.onDark};
}

.checkbox-container.is-enabled {
  --toggle-thumb-color: var(--text-on-accent);
}

.titlebar .titlebar-button.mod-close:hover .svg-icon {
  fill: var(--text-on-accent);
  stroke: var(--text-on-accent);
}

/* Code in reading view. Obsidian groups these tokens differently from the Phiolet editor themes. */
.token.comment,
.token.prolog,
.token.doctype,
.token.cdata,
.token.keyword,
.token.parameter,
.token.triple-quoted-string {
  font-style: italic;
}

pre .token.class-name,
pre .token.builtin,
pre .token.attr-name {
  color: var(--phiolet-type);
}

pre .token.attr-value {
  color: var(--phiolet-str);
}

pre .token.atrule,
pre .token.key,
pre .token.important,
pre .language-json .token.property,
pre .language-css .token.property {
  color: var(--phiolet-kw);
}

pre .token.selector {
  color: var(--phiolet-fn);
}

pre .token.boolean,
pre .token.null {
  color: var(--phiolet-num);
  font-style: normal;
  font-weight: inherit;
}

pre .token.decorator,
pre .token.annotation,
pre .token.attribute,
pre .token.constant {
  color: var(--phiolet-num);
}

/* Commands that are built into the shell. In other languages "builtin" is mostly a type. */
pre .language-bash .token.builtin,
pre .language-sh .token.builtin,
pre .language-shell .token.builtin {
  color: var(--phiolet-fn);
}

pre .token.coord {
  color: var(--phiolet-comment);
}

pre .token.inserted {
  color: var(--phiolet-add);
}

pre .token.deleted {
  color: var(--phiolet-err);
}

/* The same in the editor, which has coarser tokens */
.cm-hmd-codeblock.cm-comment,
.cm-hmd-codeblock.cm-keyword {
  font-style: italic;
}

.cm-hmd-codeblock.cm-def {
  color: var(--phiolet-fn);
}

.cm-hmd-codeblock.cm-property,
.cm-hmd-codeblock.cm-variable {
  color: var(--phiolet-fg);
}

.cm-hmd-codeblock.cm-builtin,
.cm-hmd-codeblock.cm-type,
.cm-hmd-codeblock.cm-attribute {
  color: var(--phiolet-type);
}

/* "Meta" is a decorator in Python and Java, but punctuation after a key in YAML. */
.cm-hmd-codeblock.cm-atom,
.cm-hmd-codeblock.cm-meta {
  color: var(--phiolet-num);
}

.cm-hmd-codeblock.cm-atom ~ .cm-meta {
  color: var(--phiolet-punct);
}

/* A property that is also a string is a key in JSON. */
.cm-hmd-codeblock.cm-property.cm-string {
  color: var(--phiolet-kw);
}`;

/** The calendar icon of Lucide, which Obsidian uses for its other icons. */
const CALENDAR = `url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2v4M16 2v4M3 10h18"/><rect width="18" height="18" x="3" y="4" rx="2"/></svg>')`;

/** The arrow that Obsidian puts after a link to a website, which is a neutral gray there. */
const ARROW = {
  ltr: 'M14 9H3v20h20V18M18 4h10v10M28 4 14 18',
  rtl: 'M18 9h11v20H9V18M14 4H4v10M4 4l14 14',
};
const arrow = (colour, way = 'ltr') =>
  `linear-gradient(transparent, transparent), url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="14" height="14" fill="none" stroke="${colour.replace('#', '%23')}" stroke-linecap="round" stroke-linejoin="round" stroke-width="3"><path d="${ARROW[way]}"/></svg>')`;

/** The tint of each kind of callout and of each colour of canvas cards. */
const TINTS = {
  violet: { callouts: ['note'], cards: [6] },
  indigo: { callouts: ['example', 'important'] },
  blue: { callouts: ['info', 'todo', 'question', 'help', 'faq'] },
  teal: { callouts: ['abstract', 'summary', 'tldr', 'tip', 'hint'], cards: [5] },
  green: { callouts: ['success', 'check', 'done'], cards: [4] },
  amber: { callouts: ['warning', 'caution', 'attention'], cards: [3] },
  orange: { cards: [2] },
  red: { callouts: ['failure', 'fail', 'missing', 'danger', 'error', 'bug'], cards: [1] },
  quote: { callouts: ['quote', 'cite'] },
};

const tintRules = Object.entries(TINTS).map(([name, { callouts = [], cards = [] }]) => {
  const selectors = [
    ...callouts.map((c) => `.theme-light .callout[data-callout="${c}"]`),
    ...cards.map((n) => `.theme-light .canvas-node.mod-canvas-color-${n}`),
  ];
  return `${selectors.join(',\n')} {\n  --phiolet-tint: var(--phiolet-tint-${name});\n}`;
}).join('\n\n');

/** The rules for the line below highlighted text in each colour that a user can pick. */
const strokeRules = ['red', 'orange', 'yellow', 'green', 'blue'].map((name) =>
  `.theme-light [data-highlight="${name}"],\n.theme-light .cm-highlight-${name} {\n  --phiolet-mark-line: var(--phiolet-stroke-${name});\n}`).join('\n\n');

/** A piece of highlighted text in the editor, and a piece that can have another one after it. The signs
 * that open and close a highlight are always at its ends. */
const PIECE = ':is(.cm-highlight, .cm-formatting-highlight, .cm-highlight-color-widget)';
const CLOSING = '.cm-formatting-highlight-end';
const BEFORE = `${PIECE}:not(${CLOSING})`;

/** What the editor puts in place of Markdown signs that it hides */
const HIDDEN = '.cm-widgetBuffer + [contenteditable="false"] + .cm-widgetBuffer';

const lightElementRules = ({ dark, light }) => `/* Two places that use the colour of the selection as a background and keep their dark text */
.theme-light .search-result-file-match,
.theme-light input:is([type="date"], [type="datetime-local"]) {
  --text-selection: var(--phiolet-sel);
}

/* Highlighted text: white on a deep colour, with a flat line below it in a clear colour, like the stroke
   of a marker. A selection has no such line. */
.theme-light {
  --highlight-opacity: 100%;
  --highlight-background-orange: var(--phiolet-mark-orange);
  --highlight-background-yellow: var(--phiolet-mark-yellow);
  --highlight-background-purple: var(--phiolet-mark);
  --phiolet-mark-line: var(--phiolet-stroke);
}

.theme-light mark,
.theme-light .cm-highlight,
.theme-light .cm-formatting-highlight {
  --text-normal: var(--phiolet-on-accent);
  --code-normal: var(--phiolet-on-accent);
  --code-background: transparent;
  --code-border-width: 0;
  --link-color: var(--phiolet-on-accent);
  --link-color-hover: var(--phiolet-on-accent);
  --link-unresolved-color: var(--phiolet-on-accent);
  --link-external-color: var(--phiolet-on-accent);
  --link-external-color-hover: var(--phiolet-on-accent);
  --tag-color: var(--phiolet-on-accent);
  --tag-color-hover: var(--phiolet-on-accent);
  --text-selection: var(--phiolet-night);

  /* Set again, because \`.is-flashing\` changes it for the paragraph around the highlight. */
  --highlight-background: var(--phiolet-mark);
  caret-color: var(--phiolet-on-accent);
}

${strokeRules}

.theme-light mark {
  padding: 0 2px;
  border-radius: 2px 2px 0 0;
  box-shadow: 0 3px var(--phiolet-mark-line);
}

/* Tags and code in it have no pill of their own. */
.theme-light .markdown-rendered mark :is(.tag, code) {
  --tag-color: var(--phiolet-on-accent);
  --tag-color-hover: var(--phiolet-on-accent);
  --tag-padding-x: 0;
  --tag-padding-y: 0;
  --code-normal: var(--phiolet-on-accent);
  --code-background: transparent;
}

/* In the editor a highlight is a row of pieces, one for each kind of text. Only its two ends have
   some space and round corners: each following piece pulls back by 2px to cover the previous piece's
   trailing padding and round corner. */
.theme-light .cm-s-obsidian span${PIECE} {
  --phiolet-mark-start: 2px;
  border-radius: var(--phiolet-mark-start) 2px 0 0;
  box-shadow: 0 3px var(--phiolet-mark-line);
}

.theme-light .cm-s-obsidian span${PIECE}:not(.cm-inline-code, .external-link) {
  padding-inline: var(--phiolet-mark-start) 2px;
}

/* Code is smaller than the text beside it, so its piece needs more space above to be level. */
.theme-light .cm-s-obsidian span.cm-highlight.cm-inline-code {
  padding-block: 0.35em 0.07em;
}

.theme-light .cm-s-obsidian ${BEFORE} + span.cm-highlight:not(.cm-formatting-highlight),
.theme-light .cm-s-obsidian ${BEFORE} + ${HIDDEN} + span.cm-highlight:not(.cm-formatting-highlight),
.theme-light .cm-s-obsidian ${BEFORE} + span.cm-formatting-highlight-end,
.theme-light .cm-s-obsidian ${BEFORE} + span.cm-highlight-color-widget {
  --phiolet-mark-start: 0px;
  margin-inline-start: -2px;
}

/* Code and external links keep Obsidian's own trailing padding instead of our 2px, so the next piece
   adds 2px back on its own start to cover their round corner without shifting the text. */
.theme-light .cm-s-obsidian :is(.cm-inline-code:not(.cm-formatting-code), .external-link) + span.cm-highlight:not(.cm-formatting-highlight, .cm-inline-code, .external-link),
.theme-light .cm-s-obsidian :is(.cm-inline-code:not(.cm-formatting-code), .external-link) + ${HIDDEN} + span.cm-highlight:not(.cm-formatting-highlight, .cm-inline-code, .external-link),
.theme-light .cm-s-obsidian :is(.cm-inline-code:not(.cm-formatting-code), .external-link) + span.cm-formatting-highlight-end {
  padding-inline-start: 2px;
}

/* Backticks of inline code inside an edited highlight are always followed by more of the highlight,
   so neither they nor the code between them need a round end or overlap from the piece after them. */
.theme-light .cm-s-obsidian span.cm-highlight.cm-formatting-code,
.theme-light .cm-s-obsidian .cm-formatting-code + span.cm-highlight.cm-inline-code {
  border-top-right-radius: 0;
}

.theme-light .cm-s-obsidian span.cm-highlight.cm-formatting-code + span.cm-highlight:not(.cm-formatting-highlight),
.theme-light .cm-s-obsidian span.cm-highlight.cm-formatting-code + span.cm-formatting-highlight-end,
.theme-light .cm-s-obsidian span.cm-highlight.cm-inline-code + span.cm-highlight.cm-inline-code {
  margin-inline-start: 0;
}

/* The dot of a highlight colour, in menus and beside the text while you edit it, has the clear colour.
   On the deep one it would not be seen. */
.theme-light .highlight-swatch[data-highlight] {
  background-color: var(--phiolet-mark-line);
}

/* Search matches are teal: in the list of results, in the editor, and in reading view. */
.theme-light .search-result-file-matched-text {
  --highlight-background: var(--phiolet-find);
  --text-normal: var(--phiolet-on-accent);
  border-radius: 2px;
}

.theme-light .cm-s-obsidian span.obsidian-search-match-highlight,
.theme-light .cm-s-obsidian span.obsidian-search-match-highlight * {
  color: var(--phiolet-on-accent);
}

.theme-light .cm-s-obsidian span.obsidian-search-match-highlight {
  background-color: var(--phiolet-find-current);
  border-radius: 1px;
  box-shadow: 0 0 0 1px var(--phiolet-find-current), ${RING('2px')};
  mix-blend-mode: normal;
}

/* Reading view lays boxes over the text instead. The first layer turns what is below it into white
   text on black, and the second one lifts the black to teal. The box is a little wider than the
   text and cuts both layers to its round corners. */
.theme-light .search-highlight > div {
  box-sizing: content-box;
  margin: 0 -1px;
  padding: 0 1px;
  overflow: hidden;
  box-shadow: none;
  opacity: 1;
  mix-blend-mode: normal;
}

.theme-light .search-highlight > div.is-active {
  box-shadow: ${RING('1px')};
}

.theme-light .search-highlight > div::before,
.theme-light .search-highlight > div::after {
  content: "";
  position: absolute;
  inset: -1px;
}

/* The brightness makes coloured text as white as black text. */
.theme-light .search-highlight > div::before {
  backdrop-filter: grayscale(1) invert(1) brightness(1.4) contrast(2.5);
}

.theme-light .search-highlight > div::after {
  background-color: var(--phiolet-find);
  mix-blend-mode: screen;
}

.theme-light .search-highlight > div.is-active::after {
  background-color: var(--phiolet-find-current);
}

/* The place that a search result or a link leads to, for a moment */
.theme-light .is-flashing {
  --highlight-background: var(--phiolet-find-soft);
  --text-normal: var(--phiolet-fg);
}

/* The current line while you write: the lightest band, a little wider than the text */
.theme-light .markdown-source-view.mod-cm6 .cm-focused .cm-line.cm-active:not(.HyperMD-table-row, .HyperMD-header, .HyperMD-codeblock) {
  background-color: var(--phiolet-line);
  border-radius: var(--radius-s);
  box-shadow: -6px 0 var(--phiolet-line), 6px 0 var(--phiolet-line);
}

/* A heading has empty space above it (none when only an empty line lies between two headings), so
   its band inherits that top padding and paints only its content box, keeping rounded top corners. */
.theme-light .markdown-source-view.mod-cm6 .cm-focused .cm-line.HyperMD-header.cm-active {
  position: relative;
  isolation: isolate;
}

.theme-light .markdown-source-view.mod-cm6 .cm-focused .cm-line.HyperMD-header.cm-active::before {
  content: "";
  position: absolute;
  z-index: -1;
  inset: -2px -6px -4px;
  padding-top: inherit;
  border-radius: var(--radius-s);
  background-origin: content-box;
  background-clip: content-box;
  background-repeat: no-repeat;
  background-image:
    radial-gradient(circle at 100% 100%, var(--phiolet-line) calc(var(--radius-s) - 0.5px), transparent var(--radius-s)),
    radial-gradient(circle at 0 100%, var(--phiolet-line) calc(var(--radius-s) - 0.5px), transparent var(--radius-s)),
    linear-gradient(var(--phiolet-line), var(--phiolet-line)),
    linear-gradient(var(--phiolet-line), var(--phiolet-line));
  background-position:
    left top,
    right top,
    center top,
    left var(--radius-s);
  background-size:
    var(--radius-s) var(--radius-s),
    var(--radius-s) var(--radius-s),
    calc(100% - var(--radius-s) * 2) calc(var(--radius-s) + 1px),
    100% 100%;
}

/* In a code block the band stays inside the frame and has a purple edge. */
.theme-light .markdown-source-view.mod-cm6 .cm-focused .cm-line.HyperMD-codeblock.cm-active {
  background-color: var(--phiolet-line);
  box-shadow: inset 2px 0 var(--phiolet-focus);
}

/* The open tab has a purple edge at the top, paler in a pane without the focus. */
.theme-light .mod-root .workspace-tabs:not(.mod-stacked) .workspace-tab-header.is-active {
  box-shadow: 0 0 0 var(--tab-outline-width) var(--tab-outline-color), inset 0 2px ${fade('title', 45)};
}

.theme-light .mod-root .workspace-tabs.mod-active:not(.mod-stacked) .workspace-tab-header.is-active {
  box-shadow: 0 0 0 var(--tab-outline-width) var(--tab-outline-color), inset 0 2px var(--phiolet-focus);
}

/* The icon of the open panel in a sidebar stays purple, also when that panel has the focus. */
.theme-light .mod-sidedock {
  --tab-text-color-focused-active: var(--phiolet-title-small);
  --tab-text-color-focused-active-current: var(--phiolet-title-small);
}

/* The open page in the settings looks like the open file in the sidebar. */
.theme-light .vertical-tab-nav-item.is-active {
  --background-modifier-hover: var(--phiolet-open);
  --text-muted: var(--phiolet-title);
  color: var(--phiolet-title-small);
}

/* The arrow after a link to a website has the blue of the link. \`:where()\` keeps these rules weak,
   because Obsidian removes the arrow in a PDF. */
:where(.theme-light) .external-link {
  background-image: ${arrow(light.fn)};
}

:where(.theme-light) .external-link:dir(rtl):not(.print *, mark *) {
  background-image: ${arrow(light.fn, 'rtl')};
}

:where(.theme-light) mark .external-link,
.theme-light .external-link.cm-highlight {
  background-image: ${arrow(light.onDark)};
}

/* Rows in popups: a picked row is lavender, and the letters that match what you type are purple. */
.theme-light :is(.menu, .prompt, .suggestion-container) {
  --background-modifier-hover: var(--phiolet-sel);
}

/* The faintest text is one step deeper where its row can turn lavender. */
.theme-light :is(.menu, .prompt, .suggestion-container, .tree-item-self:hover) {
  --text-faint: var(--phiolet-muted);
}

.theme-light .suggestion-highlight {
  color: var(--phiolet-title);
}

.theme-light .is-selected .suggestion-highlight {
  color: var(--phiolet-title-row);
}

.theme-light .menu-item.is-disabled {
  --text-faint: var(--phiolet-dim);
}

/* Inline code is teal, as in the editor themes, to stay apart from titles and links. */
.theme-light .markdown-rendered :not(pre) > code:not(mark *),
.theme-light .cm-s-obsidian span.cm-inline-code:not(.cm-hmd-indented-code) {
  --code-normal: var(--phiolet-inline);
  --code-border-width: 0;
}

/* Code where the roles of Obsidian differ from those of the light editor themes: units and colours are
   green like numbers, and the flags of a command are teal and upright, as in the editor. */
.theme-light pre .token:is(.unit, .hexcode, .color) {
  color: var(--phiolet-num);
}

.theme-light pre :is(.language-bash, .language-sh, .language-shell) .token.parameter {
  color: var(--phiolet-type);
  font-style: normal;
}

/* Changed lines in a diff have a band across the code block, in reading view and in the editor.
   In the editor the span paints a full-width layer behind the line, leaving room for the active edge. */
.theme-light .markdown-rendered pre .language-diff > .token:is(.inserted, .deleted) {
  display: block;
  margin-inline: calc(var(--size-4-4) * -1);
  padding-inline: var(--size-4-4);
  line-height: calc(var(--font-text-size) * var(--line-height-normal));
}

.theme-light .markdown-source-view.mod-cm6 .cm-line.HyperMD-codeblock {
  position: relative;
  isolation: isolate;
}

/* Keep the language flair on the opening fence above the first code line's stacking context. */
.theme-light .markdown-source-view.mod-cm6 .cm-line.HyperMD-codeblock-begin {
  z-index: 1;
}

.theme-light .markdown-source-view.mod-cm6 .cm-hmd-codeblock.cm-positive::before,
.theme-light .markdown-source-view.mod-cm6 .cm-hmd-codeblock.cm-negative::before {
  content: "";
  position: absolute;
  z-index: -1;
  inset: 0;
  pointer-events: none;
}

.theme-light pre .language-diff > .token.inserted,
.theme-light .markdown-source-view.mod-cm6 .cm-hmd-codeblock.cm-positive::before {
  background-color: var(--phiolet-line-added);
}

.theme-light pre .language-diff > .token.deleted,
.theme-light .markdown-source-view.mod-cm6 .cm-hmd-codeblock.cm-negative::before {
  background-color: var(--phiolet-line-removed);
}

.theme-light .markdown-source-view.mod-cm6 .cm-focused .cm-active > .cm-hmd-codeblock.cm-positive::before,
.theme-light .markdown-source-view.mod-cm6 .cm-focused .cm-active > .cm-hmd-codeblock.cm-negative::before {
  left: 2px;
}

/* While you edit a code block, its first and last line are gray like other Markdown signs. */
.theme-light .cm-s-obsidian :is(.HyperMD-codeblock-begin, .HyperMD-codeblock-end) {
  --code-normal: var(--text-faint);
}

/* The editor gives functions, classes, parameters and variables one class. A function or a class comes
   after a keyword or a type. So does a declared variable, as in \`const x =\`, and a parameter after one
   with a type, and those get the same colour. Other parameters are plain text. */
.theme-light .cm-hmd-codeblock.cm-def {
  color: var(--phiolet-fg);
}

.theme-light :is(.cm-keyword, .cm-type, .cm-variable-3) + .cm-hmd-codeblock + .cm-hmd-codeblock.cm-def,
.theme-light .cm-hmd-codeblock.cm-callee {
  color: var(--phiolet-fn);
}

/* In the editor a key in YAML has the class of a constant, and a selector in CSS that of a string.
   A YAML key is the first span on its line or follows a list or flow marker. */
.theme-light .cm-hmd-codeblock.cm-atom:first-of-type,
.theme-light .cm-meta + .cm-hmd-codeblock.cm-atom {
  color: var(--phiolet-kw);
}

.theme-light .cm-hmd-codeblock.cm-qualifier {
  color: var(--phiolet-fn);
}

/* A command without a hotkey has no pill, so the assigned ones stand out. */
.theme-light .setting-hotkey.mod-empty {
  background-color: transparent;
  color: var(--phiolet-faint);
}

/* The focus ring has the purple of these controls, so there is a gap between the two. */
.theme-light :is(button.mod-cta, input[type="checkbox"]:checked):focus-visible {
  box-shadow: 0 0 0 2px var(--phiolet-pop), 0 0 0 4px var(--phiolet-focus);
}

.theme-light .checkbox-container:focus-visible {
  outline-offset: 2px;
}

/* The icon of a date field. The browser's own is a neutral gray. */
.theme-light input:is([type="date"], [type="datetime-local"])::-webkit-calendar-picker-indicator {
  opacity: 1;
  background: var(--icon-color);
  -webkit-mask: ${CALENDAR} center / 13px no-repeat;
}

/* The tint is empty for a callout or a card with a colour of the user's own, so Obsidian's own mix
   of that colour follows. */
.theme-light .callout,
.theme-light .canvas-node {
  --phiolet-tint: initial;
}

${tintRules}

/* Headings on a tint use the same violet as small text on the sidebar. */
.theme-light .is-flashing,
.theme-light .callout,
.theme-light .canvas-node.is-themed {
  --h1-color: var(--phiolet-title-small);
  --h2-color: var(--phiolet-title-small);
  --h3-color: var(--phiolet-title-small);
  --h4-color: var(--phiolet-title-small);
}

/* The title of a callout is one step deeper than its icon. */
.theme-light .callout {
  --callout-title-color: color-mix(in srgb, var(--callout-color) 85%, var(--phiolet-fg));
  background-color: var(--phiolet-tint, color-mix(in srgb, var(--callout-color) 10%, transparent));
}

/* Amber that is dark enough for text looks brown, so the icon of a warning is brighter. */
.theme-light .callout:is([data-callout="warning"], [data-callout="caution"], [data-callout="attention"]) .callout-icon .svg-icon {
  color: var(--phiolet-warn-mark);
}

/* Tags and inline code on a tint are lighter than it. */
.theme-light .callout,
.theme-light .canvas-node.is-themed {
  --tag-background: ${fade('pop', 70)};
}

.theme-light :is(.callout, .canvas-node.is-themed) :is(:not(pre) > code:not(mark *), .cm-inline-code:not(.cm-highlight)) {
  --code-background: ${fade('pop', 60)};
}

/* The preview of a linked note and the controls of a canvas lie on top of the page, so they are lighter
   than it. Canvas cards are too, also because a tint on the colour of the page is too dark for purple
   headings. */
.theme-light .popover,
.theme-light .canvas-control-item,
.theme-light .canvas-card-menu,
.theme-light .canvas-node-container {
  --background-primary: var(--phiolet-pop);
}

.theme-light .canvas-node.is-themed .canvas-node-content {
  background-color: var(--phiolet-tint, color-mix(in srgb, var(--canvas-color) 7%, transparent));
}

/* A group is paler than a card of the same colour, so the cards on it stand out. */
.theme-light .canvas-node-group.is-themed .canvas-node-content {
  background-color: color-mix(in srgb,
    var(--phiolet-tint, color-mix(in srgb, var(--canvas-color) 14%, transparent)) 25%, transparent);
}

/* Notices are dark, so purple, gray and the status colours are pale on them. */
.theme-light .notice {
  --text-muted: var(--phiolet-sel);
  --text-faint: var(--phiolet-sel);
  --text-error: ${dark.err};
  --text-warning: ${dark.warn};
  --text-success: ${dark.add};
  --text-accent: var(--phiolet-sel);
  --text-accent-hover: var(--phiolet-on-accent);
}

.theme-light .notice progress[value]::-webkit-progress-bar {
  background-color: var(--phiolet-punct);
}`;

/** `#ffffff` as `#fff`, which is what the official lint configuration asks for. */
const shorten = (css) => css.replace(/#([0-9a-f])\1([0-9a-f])\2([0-9a-f])\3(?:([0-9a-f])\4)?\b/g, '#$1$2$3$4');

function themeCss() {
  const dark = darkTokens(MODES.dark);
  return shorten(`/*
 * Phiolet for Obsidian: five dark levels and two light themes.
 * ${PROJECT.url}
 * MIT licence. Generated by scripts/obsidian.mjs, do not edit.
 */

${settingsBlock()}

/* ---- Levels ----
   A dark level is its seven colours, and the text colours follow further down. A light theme has
   every colour here. All other rules read them, so a CSS snippet that sets them makes a level of
   its own. */

${levelRules()}

/* ---- Text and code colours of the dark levels ---- */

.theme-dark {
${tokens(dark)}
${numberVariables(MODES.dark, dark)}
}

/* ---- Obsidian's variables, for dark and light ---- */

${MAPPING}

${DARK_ROLES}

${LIGHT_ROLES}

${MOBILE}

${print(MODES.light)}

/* ---- Elements ---- */

${elementRules(MODES)}

/* ---- Elements in light only ---- */

${lightElementRules(MODES)}
`);
}

/** A light theme as a snippet, for people who do not use Style Settings. */
function lightSnippet(l) {
  return shorten(`/* ${l.name} for Obsidian, in place of ${LEVELS.find((o) => o.appearance === 'light' && o.isDefault).name}. Needs the Phiolet theme.
   ${PROJECT.url}
   Generated by scripts/obsidian.mjs, do not edit. */

${l.mode}${l.mode} {
${tokens(levelTokens(l.p))}
${lightColours(l)}
}
`);
}

/** Refreshes the snippet and the table of the dark levels in the README, between their two comments. */
function readme() {
  const path = 'obsidian/README.md';
  const deep = LEVELS.find((l) => l.id === 'phiolet-deep');
  const names = Object.keys(levelTokens(deep.p));
  const snippet = `\`\`\`css
/* ${deep.name} */
${deep.mode}${deep.mode} {
${tokens(levelTokens(deep.p))}
}
\`\`\``;
  const table = [
    `| Level | ${names.map((n) => `\`${n}\``).join(' | ')} |`,
    `|---|${names.map(() => '---|').join('')}`,
    ...LEVELS.filter((l) => l.appearance === 'dark').map((l) => `| ${l.name} | ${Object.values(levelTokens(l.p)).map((c) => `\`${c}\``).join(' | ')} |`),
  ].join('\n');
  let text = readFileSync(join(ROOT, path), 'utf8');
  for (const [name, body] of [['snippet', snippet], ['levels', table]]) {
    const between = new RegExp(`(<!-- ${name} -->\\n)[\\s\\S]*?(<!-- /${name} -->)`);
    if (!between.test(text)) throw new Error(`${path} has no <!-- ${name} --> section`);
    text = text.replace(between, (_, open, close) => `${open}${body}\n${close}`);
  }
  write(path, text);
}

export function build() {
  write('obsidian/Phiolet/manifest.json', {
    name: PROJECT.name,
    version: '1.0.2', // its own number: Obsidian offers an update only when this one changes
    minAppVersion: MIN_APP_VERSION,
    author: PROJECT.author,
    authorUrl: `https://github.com/${PROJECT.author}`,
  });
  write('obsidian/Phiolet/theme.css', themeCss());
  write('obsidian/LICENSE', readFileSync(join(ROOT, 'LICENSE'), 'utf8')); // for the theme's own repository
  for (const l of LEVELS.filter((o) => o.appearance === 'light' && !o.isDefault)) write(`obsidian/snippets/${l.id}.css`, lightSnippet(l));
  readme();
}
