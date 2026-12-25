// Generates the Zed theme file, themes/phiolet.json, and the manifest of the Zed extension,
// extension.toml. Suzuri reads the same theme file.

import { PROJECT, THEMES, write } from './common.mjs';
import { ansi, alpha, mix, oklch } from './palette.mjs';
import { veil, washes } from './vscode.mjs';

const NONE = '#00000000';

/** Blue in both; keywords and functions swap in light. */
const linkBlue = (p) => (p.light ? p.fn : p.kw);
/** Dim text that people still have to read. */
const faintText = (p) => (p.light ? p.muted : mix(p.dim, p.muted, 0.5));

/** Suggested code that is not there yet. */
const ghost = (p) => p.ghost ?? faintText(p);

export const hl = (color, font_style = null, font_weight = null) => ({ color, font_style, font_weight });

/** The syntax colours by Zed's token names. scripts/t3code.mjs uses them as well. */
export function syntax(p) {
  const link = linkBlue(p), faint = faintText(p);
  return {
    attribute: hl(p.type),
    'attribute.builtin': hl(p.num), // @property, @classmethod and @staticmethod in Python
    boolean: hl(p.num),
    comment: hl(p.comment, 'italic'),
    'comment.doc': hl(p.comment, 'italic'),
    concept: hl(p.type),
    constant: hl(p.num),
    'constant.builtin': hl(p.num),
    constructor: hl(p.type),
    'diff.delta': hl(p.mod),
    'diff.minus': hl(p.err),
    'diff.plus': hl(p.add),
    embedded: hl(p.fg),
    emphasis: hl(p.fg, 'italic'),
    'emphasis.strong': hl(p.fg, null, 700),
    enum: hl(p.type),
    function: hl(p.fn),
    'function.decorator': hl(p.num),
    'function.kwargs': hl(p.fg, 'italic'),
    hint: hl(p.muted),
    keyword: hl(p.kw, 'italic'),
    label: hl(p.type),
    lifetime: hl(p.type),
    link_text: hl(link),
    link_uri: hl(p.str),
    'markup.heading': hl(p.title, null, 700),
    'markup.link.url': hl(p.str),
    namespace: hl(p.fg),
    number: hl(p.num),
    operator: hl(p.punct),
    predictive: hl(ghost(p), 'italic'),
    preproc: hl(p.kw),
    primary: hl(p.fg),
    property: hl(p.fg),
    'property.json_key': hl(p.kw),
    punctuation: hl(p.punct),
    'punctuation.bracket': hl(p.punct),
    'punctuation.delimiter': hl(p.punct),
    'punctuation.list_marker': hl(p.num),
    'punctuation.special': hl(p.punct),
    selector: hl(p.fn),
    'selector.pseudo': hl(p.fn),
    strikethrough: hl(p.comment),
    string: hl(p.str),
    'string.doc': hl(p.str, 'italic'),
    'string.escape': hl(p.type),
    'string.regex': hl(p.type),
    'string.special': hl(p.num), // mostly colour codes in CSS
    'string.special.symbol': hl(p.num),
    tag: hl(p.kw),
    'tag.component': hl(p.type),
    'text.literal': hl(p.inline ?? p.title), // inline code, which must not look like a link
    title: hl(p.title, null, 700),
    type: hl(p.type),
    'type.builtin': hl(p.type),
    'type.unit': hl(p.num), // px, em and so on in CSS
    variable: hl(p.fg),
    'variable.builtin': hl(p.fg, 'italic'),
    'variable.parameter': hl(p.fg, 'italic'),
    'variable.special': hl(p.fg, 'italic'),
    variant: hl(p.num),
  };
}

function zedStyle(t) {
  const { p } = t;
  const a = ansi(p);
  // Backgrounds for lines and messages with a status. A layer of red itself would turn pink on violet.
  const { added, removed, incoming, caution, match } = washes(t);
  const dimmed = (c) => mix(c, p.side, 0.35);
  const status = (name, c, background = alpha(c, 0.14)) => ({ [name]: c, [`${name}.background`]: background, [`${name}.border`]: alpha(c, 0.4) });
  const terminal = {};
  for (const name of ['black', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white']) {
    const bright = a['bright' + name[0].toUpperCase() + name.slice(1)];
    terminal[`terminal.ansi.${name}`] = a[name];
    terminal[`terminal.ansi.bright_${name}`] = bright;
    terminal[`terminal.ansi.dim_${name}`] = dimmed(a[name]);
  }
  const player = (c) => ({ cursor: c, background: c, selection: alpha(c, 0.24) });
  const pop = p.pop ?? p.side, row = p.selSoft ?? p.hi;
  const link = linkBlue(p), faint = faintText(p);
  const bar = p.light ? p.accent : p.muted; // scrollbars and active indent guides, drawn translucent
  const control = p.control ?? { fill: p.hi, hover: p.active, down: p.border, off: p.hover };
  const ignored = p.ignored ?? p.dim;
  const info = p.find ?? link; // also the marks of search matches in the scrollbar, so in light it is their teal
  const onBadge = p.onDark ?? p.bg;
  // The modes that select text have a pale lilac badge with dark text, and the normal mode a violet one with white text.
  const [visual, onVisual] = p.light ? [p.selSoft, p.fg] : [p.accent, onBadge];
  const hunk = (name, c, { line }) => ({
    [`editor.diff_hunk.${name}.background`]: veil(line, p.bg),
    [`editor.diff_hunk.${name}.hollow_background`]: veil(mix(p.bg, line, 0.5), p.bg), // staged changes
    [`editor.diff_hunk.${name}.hollow_border`]: alpha(c, 0.36),
  });
  const badge = (name, background, foreground) => ({ [`vim.${name}.background`]: background, [`vim.${name}.foreground`]: foreground });

  return {
    accents: p.brackets ?? [p.kw, p.fn, p.type, p.str, p.num], // pairs of brackets, when that setting is on
    'background.appearance': 'opaque',

    border: p.border,
    'border.variant': p.edge ?? p.active, // the line between the bar with the path and the code, and also the lines in popups
    'border.focused': p.focus,
    'border.selected': p.focus,
    'border.transparent': NONE,
    'border.disabled': p.hi,
    'pane_group.border': p.border,

    background: p.side,
    'surface.background': p.side,
    'elevated_surface.background': pop,
    'element.background': control.fill,
    'element.hover': control.hover,
    'element.active': control.down,
    'element.selected': p.open ?? p.active, // the open file in the project panel, always on screen, so quieter than a picked row
    'element.disabled': control.off,
    // Selected text in popups, the agent panel and rendered Markdown. Zed's own value, the selection
    // colour at a quarter of its strength, is only strong enough in the light themes.
    ...(p.light ? {} : { 'element.selection_background': p.sel }),
    'drop_target.background': alpha(p.focus, 0.3),
    'drop_target.border': p.focus,
    'ghost_element.background': NONE,
    'ghost_element.hover': p.hover,
    'ghost_element.active': p.active,
    'ghost_element.selected': row,
    'ghost_element.disabled': NONE,

    text: p.fg,
    'text.muted': p.label ?? p.muted, // the names of files and of tabs that are not open, and other secondary text
    'text.placeholder': faint,
    'text.disabled': p.dim,
    'text.accent': link, // icons that are switched on, and also every link in rendered Markdown, so it stays blue
    icon: p.punct,
    'icon.muted': p.muted,
    'icon.disabled': p.dim,
    'icon.placeholder': p.dim,
    'icon.accent': p.accent,
    'debugger.accent': p.err, // breakpoints

    'status_bar.background': p.side,
    'title_bar.background': p.side,
    'title_bar.inactive_background': p.side,
    'toolbar.background': p.bar ?? p.bg, // the bar with the path. It continues the active tab
    'tab_bar.background': p.side,
    'tab.inactive_background': p.side,
    'tab.active_background': p.bar ?? p.bg,
    // Zed has no text colour for a highlight. It lightens text on a dark highlight by itself
    // (the editor setting minimum_contrast_for_highlights), which the search matches of the light themes
    // rely on. Their selection is pale enough for Zed to leave the text alone at the default of 45. A
    // setting of 75 turns selected text almost black.
    ...(p.light
      ? { 'search.match_background': p.findLift, 'search.active_match_background': p.findUnder }
      // Zed also selects the current match, and the selection drawn over it takes away a part of the amber.
      : { 'search.match_background': alpha(p.warn, 0.26), 'search.active_match_background': alpha(p.warn, 0.7) }),
    'panel.background': p.side,
    'panel.focused_border': p.focus,
    'panel.indent_guide': alpha(p.border, 0.7),
    'panel.indent_guide_hover': p.border,
    'panel.indent_guide_active': alpha(bar, 0.5),
    'pane.focused_border': NONE,

    'scrollbar.thumb.background': alpha(bar, 0.2),
    'scrollbar.thumb.hover_background': alpha(bar, 0.35),
    'scrollbar.thumb.active_background': alpha(bar, 0.5),
    'scrollbar.thumb.border': NONE,
    'scrollbar.track.background': NONE,
    'scrollbar.track.border': NONE,

    'editor.foreground': p.fg,
    'editor.background': p.bg,
    'editor.gutter.background': p.bg,
    'editor.subheader.background': p.side,
    'editor.active_line.background': p.line ?? p.hi,
    'editor.highlighted_line.background': p.hi,
    'editor.line_number': p.lineNo ?? p.muted,
    'editor.active_line_number': p.fg,
    'editor.hover_line_number': p.fg,
    'editor.code_lens.foreground': p.muted,
    'editor.debugger_active_line.background': p.light ? veil(caution.word, p.bg) : alpha(p.warn, 0.2),
    // Zed draws these mostly on the selection, so in light they are a lilac that shows on the pale purple.
    'editor.invisible': p.light ? oklch(0.63, 0.09, 287) : alpha(p.muted, 0.35),
    'editor.wrap_guide': alpha(p.border, 0.6),
    'editor.active_wrap_guide': p.border,
    'editor.indent_guide': alpha(p.border, 0.7),
    'editor.indent_guide_active': alpha(bar, 0.5),
    'editor.document_highlight.read_background': p.wordStrong ?? alpha(p.sel, 0.5),
    'editor.document_highlight.write_background': p.selSoft ?? alpha(p.sel, 0.75),
    'editor.document_highlight.bracket_background': alpha(p.focus, 0.3),

    'terminal.background': p.side,
    'terminal.ansi.background': p.side,
    'terminal.foreground': p.fg,
    'terminal.bright_foreground': p.fg,
    'terminal.dim_foreground': p.muted,
    ...terminal,

    'link_text.hover': link,

    // Git. Zed's own values for the keys below are its stock green, blue and dark red.
    'version_control.added': p.add,
    'version_control.deleted': p.err,
    'version_control.modified': p.mod,
    'version_control.renamed': p.renamed ?? p.type,
    'version_control.conflict': p.warn,
    'version_control.ignored': ignored,
    ...hunk('added', p.add, added),
    ...hunk('deleted', p.err, removed),
    'version_control.word_added': veil(added.word, added.line),
    'version_control.word_deleted': veil(removed.word, removed.line),
    'version_control.conflict_marker.ours': veil(added.line, p.bg),
    'version_control.conflict_marker.theirs': veil(incoming.line, p.bg),

    // The mode badge of Vim and Helix. Zed's label for a jump falls back to the error red.
    ...badge('normal', p.button, '#ffffff'),
    ...badge('helix_normal', p.button, '#ffffff'),
    ...badge('insert', link, onBadge),
    ...badge('visual', visual, onVisual),
    ...badge('visual_line', visual, onVisual),
    ...badge('visual_block', visual, onVisual),
    ...badge('helix_select', visual, onVisual),
    ...badge('replace', p.type, onBadge),
    'vim.helix_jump_label.foreground': p.accent,

    ...status('conflict', p.warn, veil(caution.line, p.bg)),
    ...status('created', p.add, veil(added.line, p.bg)),
    ...status('deleted', p.err, veil(removed.line, p.bg)),
    ...status('error', p.err, veil(removed.line, p.bg)),
    ...status('hidden', p.dim),
    ...status('hint', p.muted),
    ...status('ignored', ignored),
    ...status('info', info, veil(p.light ? match.line : incoming.line, p.bg)),
    ...status('modified', p.kwSmall ?? p.mod), // file names. The marks beside the code are version_control.modified
    ...status('predictive', ghost(p)),
    ...status('renamed', p.renamed ?? p.type),
    ...status('success', p.add, veil(added.line, p.bg)),
    ...status('unreachable', p.muted),
    ...status('warning', p.warn, veil(caution.line, p.bg)),

    // The first is you and the last is the AI agent, so those two have to differ. The others are
    // people you work with. Zed fills a list shorter than eight with its own colours.
    players: [
      { cursor: p.accent, background: p.accent, selection: p.selVeil ?? p.sel },
      player(p.type), player(p.str), player(p.num), player(p.punct),
      player(mix(p.type, p.str, 0.5)), player(mix(p.kw, p.fn, 0.5)), player(link),
    ],

    syntax: syntax(p),
  };
}

/** The manifest at the root of the repository, which makes it a Zed extension. */
const manifest = `# Phiolet for Zed. ${PROJECT.url} (MIT)
# Generated by scripts/zed.mjs, do not edit.
id = "phiolet-theme"
name = "${PROJECT.name}"
version = "${PROJECT.version}"
schema_version = 1
authors = ["${PROJECT.author}"]
description = "${PROJECT.description}"
repository = "${PROJECT.url}"
`;

export function build() {
  write('themes/phiolet.json', {
    $schema: 'https://zed.dev/schema/themes/v0.2.0.json',
    name: PROJECT.name,
    author: PROJECT.author,
    themes: THEMES.map((t) => ({ name: t.name, appearance: t.appearance, style: zedStyle(t) })),
  });
  write('extension.toml', manifest);
}
