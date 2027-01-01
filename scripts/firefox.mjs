// Generates the Firefox themes: extras/firefox/manifest.json and extras/firefox/haze/manifest.json, with their icons.
//
// One add-on holds two looks. Firefox uses `theme` in light mode and `dark_theme` in dark mode.
// The dark look is the same in both add-ons, and the light one is Phiolet Day or Phiolet Day Haze.

import { lightFrame, lightFrameIdle, renderIcon } from './chromium.mjs';
import { DARK, LIGHT, PROJECT, theme, write } from './common.mjs';
import { alpha } from './palette.mjs';

function look(t) {
  const { p } = t;
  const light = Boolean(p.light);
  const frame = light ? lightFrame(t) : p.side;  // window frame and inactive tabs
  const toolbar = light ? p.bar : p.active;      // toolbar and active tab, as in the Chromium themes
  const field = light ? p.pop : p.sel;      // address bar
  const pop = p.pop ?? p.hi;                // menus and panels
  const row = p.selSoft ?? p.sel;           // the highlighted row
  const link = light ? p.fn : p.kw;

  return {
    colors: {
      frame,
      frame_inactive: light ? lightFrameIdle(t) : frame, // a window in the background
      tab_background_text: p.punct,
      tab_background_separator: p.box ?? p.border,
      tab_selected: toolbar,
      tab_text: p.fg,
      tab_line: light ? p.accent : toolbar,

      toolbar,
      toolbar_text: p.fg,
      toolbar_top_separator: toolbar,
      toolbar_bottom_separator: p.edge ?? p.border,
      toolbar_vertical_separator: light ? p.border : p.sel,
      icons: p.accent,
      icons_attention: link,
      button_background_hover: alpha(p.focus, light ? 0.14 : 0.25),
      button_background_active: alpha(p.focus, light ? 0.24 : 0.4),

      toolbar_field: field,
      toolbar_field_text: p.fg,
      toolbar_field_border: p.fieldEdge ?? field,
      toolbar_field_focus: light ? p.pop : p.border,
      toolbar_field_text_focus: p.fg,
      toolbar_field_border_focus: p.focus,
      toolbar_field_highlight: light ? p.selPale : p.button, // selected text
      toolbar_field_highlight_text: light ? p.fg : '#ffffff',

      popup: pop,
      popup_text: p.fg,
      popup_border: p.border,
      popup_highlight: row,
      popup_highlight_text: p.fg,

      sidebar: p.side,
      sidebar_text: p.fg,
      sidebar_border: p.border,
      sidebar_highlight: row,
      sidebar_highlight_text: p.fg,

      ntp_background: p.bg,
      ntp_card_background: pop,
      ntp_text: p.fg,
    },
    properties: { color_scheme: t.appearance, content_color_scheme: t.appearance },
  };
}

function addon(folder, name, id, light) {
  write(`${folder}/manifest.json`, {
    manifest_version: 2,
    name,
    version: PROJECT.version,
    description: `Blues and purples on a violet-gray: Phiolet in dark mode, ${light.name} in light mode.`,
    author: PROJECT.author,
    homepage_url: PROJECT.url,
    icons: { 128: 'icon128.png' },
    browser_specific_settings: { gecko: { id } },
    theme: look(light),
    dark_theme: look(DARK),
  });
  renderIcon('assets/logo/logo.svg', `${folder}/icon128.png`, 128);
}

export function build() {
  addon('extras/firefox', PROJECT.name, 'phiolet@fzizzle', LIGHT);
  addon('extras/firefox/haze', `${PROJECT.name} Haze`, 'phiolet-haze@fzizzle', theme('phiolet-day-haze'));
}
