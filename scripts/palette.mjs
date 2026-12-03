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
 * The 16 terminal colours. Magenta, blue and cyan are the three main code colours:
 * functions (the default purple), strings and keywords.
 */
export function ansi(p) {
  const lighter = (c) => mix(c, '#ffffff', 0.3);
  return {
    black: p.border, red: p.err, green: p.add, yellow: p.warn,
    blue: p.str, magenta: p.fn, cyan: p.kw, white: p.punct,
    brightBlack: p.dim, brightRed: lighter(p.err), brightGreen: lighter(p.add), brightYellow: lighter(p.warn),
    brightBlue: lighter(p.str), brightMagenta: lighter(p.fn), brightCyan: lighter(p.kw), brightWhite: p.fg,
  };
}
