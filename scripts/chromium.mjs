// Generates the Chromium themes: extras/chromium/<id>/manifest.json, with an icon in each folder.
//
// Chromium has no separate colour for the active tab: it takes `toolbar`. The address bar field is
// calculated by the browser from `toolbar` too.

import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { PROJECT, ROOT, THEMES, write } from './common.mjs';
import { oklch } from './palette.mjs';

/** Draws an SVG of the repository as a square PNG with `margin` transparent pixels on each side. */
export function renderIcon(svg, png, size, margin = 0) {
  const out = join(ROOT, png);
  mkdirSync(dirname(out), { recursive: true });
  try {
    execFileSync('rsvg-convert', [
      `--width=${size - 2 * margin}`, `--height=${size - 2 * margin}`,
      `--page-width=${size}`, `--page-height=${size}`, `--left=${margin}`, `--top=${margin}`,
      join(ROOT, svg), '-o', out,
    ]);
    console.log('wrote', png);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    console.log('kept', png, '(rsvg-convert is not installed)');
  }
}

const DESCRIPTIONS = {
  dark: 'A dark theme on a gray with a little ultraviolet in it, with lilac icons.',
  light: 'A light theme on a pale lilac-gray, with violet icons.',
};

/**
 * The window frame of a browser, with the tabs that are not open. Deeper and more violet than the tab bar
 * of the editors, because a browser has no line to mark the open tab.
 */
export const lightFrame = ({ L }) => oklch(L - 0.075, 0.055, 287);
/** The same for a window in the background: paler and almost gray, but deep enough to show the open tab. */
export const lightFrameIdle = ({ L }) => oklch(L - 0.05, 0.022, 287);

/**
 * The toolbar and the open tab. A little more violet than in the editors, because Chromium makes its
 * address bar out of this colour by darkening it, which would end in a plain gray.
 */
const lightToolbar = ({ L }) => oklch(L - 0.003, 0.03, 290);

/** Chromium only accepts colours as lists of integers. */
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/**
 * Only the keys that change something in Chromium 159. Left out after a test with loud colours:
 * the incognito keys, because incognito windows always use the browser's own colours, and
 * ntp_link and ntp_header, which nothing on the new tab page uses any more.
 */
function colors(t) {
  const { p } = t, light = Boolean(p.light);
  const frame = light ? lightFrame(t) : p.side;  // window frame and inactive tabs
  const idle = light ? lightFrameIdle(t) : frame; // the same in a window in the background
  const toolbar = light ? lightToolbar(t) : p.active; // toolbar, active tab, bookmarks bar, side panel
  const keys = {
    frame,
    frame_inactive: idle,
    button_background: frame,               // minimise, maximise and close buttons on Windows
    background_tab: frame,
    background_tab_inactive: idle,
    tab_background_text: p.punct,
    tab_background_text_inactive: p.muted,

    toolbar,
    tab_text: p.fg,
    toolbar_text: p.fg,
    bookmark_text: p.punct,
    toolbar_button_icon: p.accent,

    omnibox_background: p.pop ?? p.border,  // the address bar while typing, and its suggestions
    omnibox_text: p.fg,

    ntp_background: p.bg,
    ntp_text: p.fg,
  };
  return Object.fromEntries(Object.entries(keys).map(([key, hex]) => [key, rgb(hex)]));
}

export function build() {
  for (const t of THEMES) {
    const dir = `extras/chromium/${t.id}`;
    write(`${dir}/manifest.json`, {
      manifest_version: 3,
      name: t.name,
      version: PROJECT.version,
      description: DESCRIPTIONS[t.appearance],
      icons: { 128: 'icon128.png' },
      theme: { colors: colors(t) },
    });
    renderIcon(`assets/logo/${t.p.light ? 'logo-day' : 'logo'}.svg`, `${dir}/icon128.png`, 128, 16);
  }
}
