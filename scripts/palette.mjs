// The Phiolet palette. Every theme file is generated from the values in this file.

/** OKLCH to an sRGB hex colour. Chroma is reduced until the colour fits in sRGB. */
export function oklch(L, C, H) {
  const h = (H * Math.PI) / 180;
  const toRgb = (c) => {
    const a = c * Math.cos(h), b = c * Math.sin(h);
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3;
    return [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s,
    ];
  };
  let c = C, rgb = toRgb(c);
  while (c > 0 && rgb.some((v) => v < -0.0005 || v > 1.0005)) { c -= 0.002; rgb = toRgb(Math.max(c, 0)); }
  return '#' + rgb.map((v) => {
    v = Math.min(1, Math.max(0, v));
    v = v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
    return Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0');
  }).join('');
}

const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** `#rrggbb` plus an opacity from 0 to 1, as `#rrggbbaa`. */
export const alpha = (hex, a) => hex + Math.round(a * 255).toString(16).padStart(2, '0');

/** Mix two hex colours: t = 0 gives a, t = 1 gives b. */
export function mix(a, b, t) {
  const x = channels(a), y = channels(b);
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

/** WCAG contrast ratio between two hex colours. */
export function contrast(a, b) {
  const lum = (hex) => {
    const [r, g, bl] = channels(hex).map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const x = lum(a), y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** Background hue: a blue-lilac "ultra violet", after the swatch #595A96. */
const HUE = 281.6;
/** Share of the violet chroma that the backgrounds keep. The rest is gray. */
const GRAY = 0.35;

/** The five darkness levels, darkest first. L is OKLCH lightness, C is chroma before graying. */
export const VARIANTS = [
  { id: 'phiolet-deep', name: 'Phiolet Deep', short: 'Deep', L: 0.205, C: 0.045 },
  { id: 'phiolet-between', name: 'Phiolet Between', short: 'Between', L: 0.22, C: 0.0525 },
  { id: 'phiolet', name: 'Phiolet', short: 'Phiolet', L: 0.235, C: 0.06 },
  { id: 'phiolet-light', name: 'Phiolet Light', short: 'Light', L: 0.27, C: 0.075 },
  { id: 'phiolet-lighter', name: 'Phiolet Lighter', short: 'Lighter', L: 0.3, C: 0.085 },
];

const gray = (L) => oklch(L, 0.004, 264);

/** Every colour of one darkness level. Only the backgrounds differ between levels. */
export function palette(v) {
  const C = v.C * GRAY;
  const violet = (dL, k) => oklch(v.L + dL, k * C, HUE);
  const code = {
    kw: oklch(0.81, 0.18, 245),    // keywords: blue
    fn: oklch(0.865, 0.17, 300),   // functions: pale lilac
    str: oklch(0.755, 0.19, 275),  // strings: indigo
    type: oklch(0.915, 0.12, 212), // types: sky blue
    num: oklch(0.91, 0.07, 135),   // numbers, constants, decorators: pale tea green, the one code colour that is not blue or purple
  };
  return {
    // backgrounds, darkest to lightest
    side: violet(-0.022, 0.82),  // sidebar, tab bar, panels, status bar
    bg: violet(0, 1),            // editor
    hover: violet(0.018, 1.08),
    hi: violet(0.036, 1.15),     // current line, selected row
    active: violet(0.058, 1.22),
    border: violet(0.085, 1.3),
    sel: oklch(Math.min(0.39, v.L + 0.14), Math.min(0.11, 1.7 * C), HUE), // text selection

    // text: white, then neutral grays
    fg: '#ffffff',
    punct: gray(0.905),   // punctuation, operators
    comment: gray(0.825),
    muted: gray(0.765),   // line numbers, inactive labels
    dim: gray(0.62),      // placeholders, disabled

    ...code,
    title: code.fn,   // titles and headings: the default purple, the same lilac as functions

    // red, amber and the strong green appear only as status colours
    err: '#ffb5ab',
    warn: '#ffe4a2',
    add: oklch(0.89, 0.16, 148),
    mod: code.str,

    // interface accents
    accent: code.fn,                     // cursor, active tab marker: the default purple
    focus: oklch(0.66, 0.13, HUE),       // focus rings
    button: oklch(0.49, 0.1, HUE),       // buttons and badges: the Ultra Violet swatch
    buttonHover: oklch(0.54, 0.11, HUE),
  };
}

/**
 * The light themes, "Phiolet Day". The background is the same blue-lilac hue as the dark levels,
 * at high lightness. L is OKLCH lightness and C is chroma, used as it is. `ink` is how much darker
 * the code colours, the grays and the status colours are, so that they read about as well on Haze as
 * on Day.
 */
export const DAY_VARIANTS = [
  { id: 'phiolet-day', name: 'Phiolet Day', short: 'Day', L: 0.955, C: 0.012, ink: 0 },
  { id: 'phiolet-day-haze', name: 'Phiolet Day Haze', short: 'Haze', L: 0.925, C: 0.02, ink: 0.02 },
];

/**
 * Every colour of one light theme. It has the keys of `palette` plus a few that only the light
 * themes need, which the builders read when `light` is set.
 *
 * The roles of blue and purple are swapped against the dark themes: keywords are violet and
 * functions are blue. Near-black text covers most of a light page, so the purple has to sit on
 * the most frequent coloured token for the theme to read as purple.
 *
 * The current line, the open file and popups are lighter than what is around them, so text on them
 * gains contrast instead of losing it. A row that is picked or selected is lavender.
 *
 * The code colours differ in lightness as well as in hue: strings are the deepest and keywords the
 * lightest. Zed lightens them on its dark highlights: it looks for a lighter tone of the same colour
 * and takes the saturation away when that tone just misses its target. The code colours, `findLift`
 * and `findUnder` are chosen together so that they stay colourful there. A small change to one of
 * them can turn a colour gray in Zed.
 */
export function dayPalette(v) {
  const FRAME = 287; // the hue of everything around the page: a little more violet than the page itself
  const frame = (dL, C) => oklch(v.L + dL, C + 0.4 * v.C, FRAME);
  const tinted = (L) => oklch(L - v.ink, 0.04, 290); // violet-gray, for secondary text
  const code = {
    kw: oklch(0.55 - 1.5 * v.ink, 0.18, 288), // keywords: a pastel blue-violet, the purple of the light themes
    fn: oklch(0.504 - v.ink / 2, 0.145, 251 - 50 * v.ink), // functions: a clear azure
    str: oklch(0.42 - 0.75 * v.ink, 0.2, 277 - 50 * v.ink), // strings: a deep indigo. Its depth tells it apart from the keywords, which are italic like docstrings, and from the functions
    type: oklch(0.495 - 0.85 * v.ink, 0.085 + v.ink / 4, 198 + 50 * v.ink), // types: teal, the hue of the search matches
    num: oklch(0.505 - 0.95 * v.ink, 0.097, 136), // numbers, constants, decorators: the tea green of the dark themes, deep enough to read here and quieter than the status green `add`
  };
  const border = frame(-0.1, 0.03);
  const bg = oklch(v.L, v.C, HUE);
  // Selected text is the purple seen through, at a quarter, and the text on it keeps its own colours.
  const selLift = oklch(0.535, 0.15, 288), selOpacity = 0x40 / 255;
  // The current search match in Zed as it shows while you type in the search bar, a vivid violet. Zed
  // then draws the selection over the match at half its opacity.
  const findViolet = mix(oklch(0.506, 0.25, 285), selLift, 0.5);
  return {
    light: true,

    // backgrounds, lightest to darkest
    pop: oklch(0.99 - 0.9 * v.ink, 0.003 + 0.3 * v.ink, HUE), // popups, menus, inputs: near-white on Day, a paler lilac on Haze
    line: oklch(v.L + 0.032 + v.ink / 5, 0.006 + 0.6 * v.C, FRAME), // current line: the lightest band, so that it stands out right below `bar`
    open: oklch(v.L + 0.03, 0.012, FRAME),       // the open file in the file tree
    bar: oklch(v.L + 0.015 + v.ink / 5, 0.006 + 0.6 * v.C, FRAME), // the active tab and the bar with the path below it, as one surface, halfway between the page and the current line
    bg,                                          // editor
    side: frame(-0.025, 0.017),                  // sidebar, tab bar, panels, status bar
    hi: frame(-0.035, 0.021),                    // quiet fills, such as key labels
    hover: frame(-0.06, 0.036),                  // a row, tab or menu under the pointer
    active: frame(-0.08, 0.038),                 // a button under the pointer, which often lies on such a row
    border,
    edge: mix(border, code.kw, 0.25),            // the line between the bar with the path and the code: violet, because the current line can lie right below it
    control: { fill: frame(-0.07, 0.03), hover: frame(-0.09, 0.033), down: frame(-0.115, 0.036), off: frame(-0.05, 0.029) }, // buttons without the purple: deep enough to be seen on a panel, and paler when disabled

    // highlights. Where the editor can recolour the text, a highlight is dark with white text.
    sel: oklch(0.446, 0.15, 288),                         // highlights that carry text in `onDark`, such as the word being read aloud: a deep version of the purple
    selLift,                                              // the purple of selected text: a calmer version
    selVeil: alpha(selLift, selOpacity),                  // selected text, where the app can draw a see-through colour
    selPale: mix(bg, selLift, selOpacity),                // the same as it looks on the page, for apps that cannot
    selSoft: oklch(v.L - 0.085 + v.ink / 2, 0.07, 285),   // selected rows, and selected text in apps where the text keeps its colours
    selCode: oklch(v.L - 0.0515, 0.07, 290.5),            // selected code in VS Code: near the hue of the purple and as strong as the screen allows, so that it need not be dark under the thin italics
    selIdle: oklch(v.L - 0.052, 0.033 + 0.75 * v.ink, 287), // the same while you type in another panel: as light as `selCode`, but grayer
    word: oklch(v.L - 0.04, 0.04, 285),                   // other occurrences of a word
    wordStrong: oklch(v.L - 0.065 + v.ink / 2, 0.055, 285),
    find: oklch(0.52, 0.09, 198),                         // search matches: teal
    findCur: oklch(0.34, 0.07, 205),                      // the current search match
    findLit: oklch(0.75, 0.095, 197),                     // the current match in VS Code, with dark text
    findSoft: oklch(0.84 - v.ink / 2, 0.08, 197),         // the current match where the text keeps its colours, as in the terminal
    findLift: oklch(0.5095, 0.086, 194),                  // search matches in Zed, only as deep as white text needs
    findViolet,
    findUnder: mix(findViolet, selLift, -selOpacity / 2 / (1 - selOpacity / 2)), // the current match in Zed: with the selection over it, `findViolet`
    findRing: oklch(0.77, 0.12, 195),
    onDark: '#ffffff',                                    // text on sel, find, findCur, focus, swatch and button

    // text: near-black, then violet-grays
    fg: oklch(0.2, 0.03, HUE),
    punct: oklch(0.36, 0.04, 290), // punctuation, operators
    comment: tinted(0.512),        // a little lighter than functions, types and numbers
    label: tinted(0.43),           // names you read and click: files, tabs that are not open
    muted: tinted(0.5),            // descriptions, titles of panels, the status bar
    lineNo: tinted(0.56),          // line numbers
    ignored: tinted(0.56),         // files that git ignores
    dim: tinted(0.63),             // placeholders, disabled
    ghost: oklch(0.565 - v.ink, 0.1, 292), // suggested code that is not there yet: a faded violet, halfway between the gray of comments and the purple of keywords

    ...code,
    // Pairs of brackets, by depth: violet, azure, teal, green and indigo. They are a little deeper than
    // the code, so that a bracket does not look like a part of the word beside it, but light enough to
    // show their hue.
    brackets: [[0.455, 0.17, 292], [0.45, 0.13, 250], [0.445, 0.08, 178], [0.44, 0.095, 134], [0.445, 0.16, 268]].map(([L, C, H]) => oklch(L - v.ink / 2, C, H)),
    title: code.kw, // titles and headings: purple, as in the dark themes
    inline: code.type, // code inside Markdown text: teal, to stay apart from the purple of titles and the blue of links
    kwSmall: oklch(0.52 - v.ink, 0.18, 288), // the purple one step deeper, for small text on the sidebar
    kwRow: oklch(0.47 - v.ink, 0.18, 288),   // deeper again, for matched letters on a selected row

    // red, amber and the strong green appear only as status colours
    err: oklch(0.5, 0.18, 33),         // a brick red, because a cooler one turns pink where it fades into violet
    warn: oklch(0.515 - v.ink, 0.12, 72),
    warnMark: oklch(0.6 - v.ink, 0.14, 70), // squiggles, icons and ruler marks: a brighter amber than text could have
    add: oklch(0.468 - 0.9 * v.ink, 0.135, 156), // an emerald, deeper than the green of numbers and the teal of types
    // Changes in the scrollbar of a diff: softer and warmer than `add` and `err`, because the violet
    // slider lies over them.
    marks: { added: oklch(0.61 - v.ink / 2, 0.17, 144), removed: oklch(0.61 - v.ink / 2, 0.16, 40) },
    mod: code.kw, // modified files and lines: the purple, not the indigo of strings as in the dark themes
    renamed: oklch(0.47 - 0.9 * v.ink, 0.09, 225), // renamed files: bluer than the teal of types, to stay apart from the green of new files

    // interface accents
    accent: code.kw,                // cursor, active tab marker
    focus: code.kw,                 // focus rings
    box: oklch(0.615 - v.ink, 0.1, 288), // the edge of a checkbox, strong enough to be seen when it is empty
    swatch: oklch(0.49, 0.1, HUE),  // the Ultra Violet swatch
    button: code.kw,                // buttons and badges
    buttonHover: oklch(0.49 - v.ink, 0.18, 288),
    badge: oklch(0.76 - v.ink, 0.12, 288), // counts in lists, with dark text: a lilac deep enough to be seen on a selected row

    // Five normal colours of the terminal. They are a step deeper than their bright versions, which
    // cannot be lighter and still be read. The blue leans away from the purple, and the cyan leans to
    // blue, to stay apart from the green.
    ansi: {
      red: oklch(0.47 - v.ink, 0.17, 33),
      yellow: oklch(0.475 - v.ink, 0.11, 75),
      blue: oklch(0.424 - v.ink / 5, 0.19, 272 + 50 * v.ink),
      magenta: oklch(0.488 - v.ink, 0.172, 288),
      cyan: oklch(0.45 - 0.9 * v.ink, 0.085, 225),
    },
    // the bright colours of the terminal: lighter than the normal ones, and more vivid. Only the blue is
    // held back, to an azure no stronger than the purple, because `ls` prints every folder in it.
    bright: {
      red: oklch(0.532 - v.ink, 0.21, 35),
      green: oklch(0.5 - v.ink, 0.17, 146),
      yellow: oklch(0.52 - v.ink, 0.15, 64),
      blue: oklch(0.523 - v.ink, 0.18, 262),
      magenta: oklch(0.535 - v.ink, 0.2, 290),
      cyan: oklch(0.505 - v.ink, 0.12, 213),
    },
  };
}

/**
 * The 16 terminal colours. In the dark themes magenta is the default purple, blue is the indigo of
 * strings and cyan is the blue of keywords. The light themes have their own red, yellow, blue, magenta
 * and cyan, because the usual ones would be too close to other colours of the terminal.
 */
export function ansi(p) {
  if (p.light) {
    // on a light background the whites are grays too. From dark to light: black, bright white, white, bright black
    const b = p.bright, n = p.ansi;
    return {
      black: p.fg, red: n.red, green: p.add, yellow: n.yellow,
      blue: n.blue, magenta: n.magenta, cyan: n.cyan, white: p.label,
      brightBlack: mix(p.lineNo, p.muted, 0.75), brightRed: b.red, brightGreen: b.green, brightYellow: b.yellow,
      brightBlue: b.blue, brightMagenta: b.magenta, brightCyan: b.cyan, brightWhite: mix(p.punct, p.fg, 0.4),
    };
  }
  const lighter = (c) => mix(c, '#ffffff', 0.3);
  return {
    black: p.border, red: p.err, green: p.add, yellow: p.warn,
    blue: p.str, magenta: p.fn, cyan: p.kw, white: p.punct,
    brightBlack: p.dim, brightRed: lighter(p.err), brightGreen: lighter(p.add), brightYellow: lighter(p.warn),
    brightBlue: lighter(p.str), brightMagenta: lighter(p.fn), brightCyan: lighter(p.kw), brightWhite: p.fg,
  };
}
