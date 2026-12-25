// Generates the Noctalia palettes: extras/noctalia/Phiolet.json, with Phiolet as dark and Phiolet Day as light,
// and Phiolet-Haze.json, with Phiolet Day Haze as light.
//
// The key names are those of palette format 2. The registry refuses unknown keys, so the files
// hold no comment.

import { DARK, LIGHT, theme, write } from './common.mjs';
import { ansi16 } from './kitty.mjs';

function mode(theme) {
  const { p } = theme;
  const light = Boolean(p.light);
  const onAccent = p.onDark ?? p.side;  // text on the coloured buttons
  const a = ansi16(theme);
  const names = ['black', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white'];
  const bright = (name) => a[`bright${name[0].toUpperCase()}${name.slice(1)}`];

  return {
    primary: p.accent,                 // lilac, or violet in the light mode
    on_primary: onAccent,
    secondary: light ? p.fn : p.kw,    // blue
    on_secondary: onAccent,
    tertiary: p.str,                   // indigo
    on_tertiary: onAccent,
    error: p.err,
    on_error: onAccent,

    surface: p.bg,
    on_surface: p.fg,
    surface_container: light ? p.pop : p.hi,  // cards sit above the panel in both modes
    on_surface_variant: p.muted,
    outline_variant: p.edge ?? p.border,      // lines, and the track of a switch that is off
    hover: light ? p.selSoft : p.buttonHover, // quieter than the accent of a chosen button: lavender in light, the Ultra Violet in dark
    on_hover: p.fg,

    terminal: {
      normal: Object.fromEntries(names.map((name) => [name, a[name]])),
      bright: Object.fromEntries(names.map((name) => [name, bright(name)])),
      foreground: p.fg,
      background: p.bg,
      selection_fg: p.fg,
      selection_bg: p.selPale ?? p.sel,
      cursor_text: p.onDark ?? p.bg,
      cursor: p.accent,
    },
  };
}

export function build() {
  for (const [name, light] of [['Phiolet', LIGHT], ['Phiolet-Haze', theme('phiolet-day-haze')]]) {
    write(`extras/noctalia/${name}.json`, { version: 2, dark: mode(DARK), light: mode(light) });
  }
}
