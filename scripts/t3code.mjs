// Generates the T3 Code themes in t3code/, one JSON file for each Phiolet theme.
//
// T3 Code takes a theme file in two ways, and they do not read the same fields:
//
//   - A file added in its settings can use everything here: the colour roles, the `syntax` field
//     with one colour for each kind of token, and the `css` field.
//   - A file in the server's theme folder has no syntax colours. T3 Code ignores that field there.
//
// The css field covers what neither of the other two can:
//
//   1. Links, chips, status colours and file icons take their colours from CSS variables, which
//      are set here. So do the changed lines of a diff, and the cursor, the selection and the
//      search matches of the file viewer. The light themes use it for more parts, see `lightCss`.
//   2. For themes from the folder, it recolours the code blocks in chats. They are highlighted with
//      the built-in "Pierre Dark" or "Pierre Light" theme, which writes each token's colour as an
//      inline style. The rules match those colours and replace them with Phiolet's. They cannot
//      reach the file viewer and the diffs, which keep the app's own syntax colours in that case.
//
// The css depends on T3 Code's internal names and colours, so an app update can break it.
// The colour roles are a documented format and stay.

import { THEMES, write } from './common.mjs';
import { alpha, mix, oklch } from './palette.mjs';
import { washes } from './vscode.mjs';
import { hl, syntax } from './zed.mjs';

const HUE = 281.6;  // the background hue of palette.mjs
const GRAY = 0.35;  // and the share of its chroma that the dark backgrounds keep
const violet = (L, C) => oklch(L, C, HUE);

/** The blue of links. Keywords and functions swap their colours in the light themes. */
const link = (p) => (p.light ? p.fn : p.kw);

/** The current search match of the light themes: a vivid violet among the teal ones, the colour it has in Zed. */
const current = (p) => mix(p.findUnder, p.selLift, 0.5);

/** Popups, cards and code blocks of the light themes. Haze has a near-white of its own, in the violet hue of the frame around it. */
const popup = (t) => (t.L > 0.94 ? t.p.pop : oklch(0.97, 0.012, 292));

/** Selected code of the light themes, a little lighter than in VS Code, because the app's file viewer shows thin italics on it. */
const selectedCode = (t) => oklch(t.L - 0.041, 0.07, 290.5);

/** A colour outside what a screen can show. The app mixes some of the colours it gets, and only such a one still has the right hue after that. */
const beyond = (...rgb) => `color(srgb ${rgb.map((v) => +v.toFixed(2)).join(' ')})`;

/**
 * What the app mixes its grays from in the code viewer of the light themes: the folds in a diff, its hovered lines
 * and the search box. Mixed half and half with the page it is a violet of about 4.6 : 1. By itself it shows as near-black.
 */
const INK = beyond(-0.12, -0.19, 0.22);

/** All 61 colour roles of T3 Code. A role that is left out would be derived from the accent, some of them pink. */
function roles(t) {
  const { p } = t;
  const light = p.light;
  const step = (dL, k, floor = 0) => violet(t.L + dL, Math.max(k * t.C * GRAY, floor)); // a dark background, lighter by dL
  const { removed, caution, incoming } = washes(t); // a layer of red on a violet page would be pink
  const onAccent = light ? p.onDark : violet(0.16, 0.03);
  const quiet = light ? p.muted : oklch(0.715, 0.004, 264);
  const label = light ? p.label : p.muted; // deep enough for the places where the app fades it
  const pop = light ? popup(t) : p.hi;

  return {
    canvas: p.bg,
    chrome: p.side,
    toolbar: p.side,
    toolbarForeground: p.fg,
    toolbarBorder: p.border,
    toolbarControl: light ? p.control.fill : p.hi,
    toolbarControlForeground: p.fg,
    toolbarControlHover: light ? p.control.hover : p.active,
    surface: pop,
    surfaceRaised: light ? pop : step(0.055, 1.2),
    surfaceOverlay: light ? pop : step(0.07, 1.25),
    text: p.fg,
    textMuted: light ? p.muted : p.comment,
    border: p.border,
    input: light ? p.edge : p.border,
    focus: light ? p.focus : p.accent,
    accent: p.accent,
    accentForeground: onAccent,
    secondary: light ? p.control.fill : p.hi,
    secondaryForeground: p.fg,
    muted: p.hi,
    mutedForeground: label,
    placeholder: quiet,
    secondaryLabel: label,
    iconMuted: quiet,

    error: p.err,
    errorForeground: p.err,
    errorSurface: removed.line,
    warning: p.warn,
    warningForeground: p.warn,
    warningSurface: caution.line,
    update: link(p),
    updateForeground: link(p),
    updateSurface: incoming.line,

    accentSurface: light ? p.hover : violet(0.4, 0.1), // hovered buttons and menu entries
    accentSurfaceForeground: p.fg,
    messageSurface: light ? p.word : step(0.075, 1.6, 0.032), // your own messages
    messageForeground: p.fg,
    messageAction: p.button, // the send button and every other solid button and switch
    messageActionForeground: '#ffffff',
    messageActionHover: p.buttonHover,

    codeBackground: light ? p.bg : p.side, // code lies on the page in light, as in the editors
    codeForeground: p.fg,
    searchMatchBackground: light ? p.find : violet(0.42, 0.1),
    searchMatchForeground: '#ffffff',
    searchMatchActiveBackground: light ? current(p) : p.accent,
    searchMatchActiveForeground: onAccent,

    sidebar: p.side,
    sidebarForeground: p.fg,
    sidebarMutedForeground: label,
    sidebarControlSurface: p.hi,
    sidebarRowHover: light ? p.hover : p.hi,
    sidebarRowActive: light ? p.open : step(0.055, 1.2),
    sidebarRowSelected: light ? p.selSoft : step(0.09, 1.6, 0.032),
    sidebarBorder: p.border,

    terminalBackground: light ? oklch(0.973, 0.012, 291) : p.side, // a pale lilac in light. The app's own 16 terminal colours need it that bright
    terminalForeground: p.fg,
    terminalCursor: p.accent,
    terminalSelection: light ? p.selSoft : violet(0.4, 0.09),
    terminalScrollbar: light ? mix(pop, p.accent, 0.35) : p.border,
    terminalScrollbarHover: light ? mix(pop, p.accent, 0.5) : step(0.16, 1.4),
  };
}

/**
 * The app tints the added and removed lines of a diff with about 6 % of a colour. That little of any
 * real red leaves a line violet or pink, so these colours lie far outside what a screen can show.
 * They were fitted to the app's way of mixing: once it has mixed them into the page, the lines of the
 * dark themes have the backgrounds that `washes` gives the editors. In the light themes they are paler
 * than the page or as light, a mint and a peach, because the changed words in them get only one more thin layer.
 */
function diffTint(t) {
  if (t.p.light) {
    return t.L > 0.94
      ? { added: beyond(0.06, 1.83, 0.01), removed: beyond(1.68, 0.62, -1) }
      : { added: beyond(-1.19, 2.13, -1.36), removed: beyond(2.37, 1.45, -1.26) };
  }
  const less = 3.2 * (t.L - 0.235); // the lighter a dark level, the more blue there is to take away
  return { added: beyond(-0.98, 1, -0.82 - less), removed: beyond(1.64, -0.59, -0.71 - less) };
}

/** Colours of links, status messages, chips, file icons and the file viewer. */
function interfaceCss(t, colors) {
  const { p } = t;
  const root = p.light ? ':root:not(.dark)' : ':root.dark';
  const blue = link(p);
  const tint = diffTint(t);
  // The marks beside changed lines also colour the changed words in them. At full strength those would be too bright for the code in the dark themes.
  // In the light themes they are as bright as a mark may be, so that the words get a clear tint and stay readable.
  const mark = (kind) => (p.light ? (kind === 'add' ? oklch(t.L - 0.34, 0.168, 146) : oklch(t.L - 0.32, 0.174, 40)) : mix(p[kind], p.side, 0.3));
  const list = (vars) => Object.entries(vars).map(([name, colour]) => `--${name}: ${colour} !important;`).join(' ');

  // The chips in a message: files, threads, terminals, pull requests and so on.
  // In the light themes they are a step deeper than in code, because a message has a violet background.
  const chip = (c) => (p.light ? mix(c, p.fg, 0.12) : c);
  const chips = {
    mention: chip(p.fn), file: chip(p.fn),
    image: p.light ? p.kwSmall : p.kw, citation: p.light ? p.kwSmall : p.kw,
    thread: chip(p.type), terminal: chip(p.type), environment: chip(p.type), skill: chip(p.type),
    video: p.str, element: p.str, 'preview-annotation': p.str, 'review-comment': p.str, model: p.str,
    'doc-pdf': p.str, 'doc-word': p.str, 'doc-spreadsheet': p.str, 'doc-slides': p.str, 'doc-epub': p.str,
    'pull-request': chip(blue), 'pr-open': p.add, 'pr-closed': p.err, 'pr-merged': p.light ? p.kwSmall : p.accent, 'pr-draft': p.muted,
  };

  // File icons by the kind of file. The app draws them in ten colours, pink, red and green among them.
  const icons = [
    [p.str, ['bash', 'bun', 'claude', 'git', 'graphql', 'html', 'image', 'json', 'markdown', 'postcss', 'ruby', 'rust', 'sass', 'svelte', 'svg', 'svgo', 'swift', 'vue', 'yml', 'zig', 'zip']],
    [blue, ['babel', 'biome', 'browserslist', 'c', 'cpp', 'docker', 'javascript', 'python', 'typescript', 'vscode', 'webpack']],
    [p.accent, ['astro', 'bootstrap', 'css', 'database', 'eslint', 'terraform', 'vite', 'wasm']],
    [p.type, ['go', 'mcp', 'npm', 'oxc', 'prettier', 'react', 'table', 'tailwind']],
    [p.muted, ['default', 'nextjs', 'stylelint', 'text']],
  ];

  return [
    `${root} { ${list({
      info: blue, 'info-foreground': blue,
      success: p.add, 'success-foreground': p.add,
      guest: p.accent, 'guest-foreground': p.accent, // messages from a guest, pink in the app
      'document-icon-stroke': p.str, // PDF, Word and similar files, each in its own colour in the app
      ...Object.fromEntries(Object.entries(chips).map(([kind, colour]) => [`context-chip-${kind}`, colour])),
      // Search in the file viewer and the diffs. One text colour serves both backgrounds, so the current match has to stay dark enough for white.
      'diffs-fg-search-match-override': colors.searchMatchForeground,
      'diffs-bg-search-match-override': colors.searchMatchBackground,
      'diffs-bg-search-match-current-override': p.light ? current(p) : violet(0.57, 0.14),
    })} }`,
    `${root} .chat-markdown :is(h1,h2,h3,h4,h5,h6) { color: ${p.title} !important; }`,
    // The file tree and the file viewer set these variables on their own element, so they have to be replaced there.
    `${root} file-tree-container { ${list({
      ...Object.fromEntries(icons.flatMap(([colour, kinds]) => kinds.map((kind) => [`trees-file-icon-color-${kind}`, colour]))),
      'trees-accent-override': p.accent,
      'trees-selected-bg-override': colors.sidebarRowSelected,
      'trees-bg-muted-override': colors.sidebarRowHover,
    })} }`,
    `${root} diffs-container { ${list({
      'diffs-editor-cursor-fg': p.accent,
      'diffs-editor-selection-bg': p.light ? selectedCode(t) : violet(0.33, 0.1), // in dark deeper than p.sel, because the app's gray comments are dim
      'diffs-editor-error-fg': p.err, 'diffs-editor-warning-fg': p.warn, 'diffs-editor-info-fg': blue,
    })} }`,
    `${root} .file-preview-virtualizer { background: ${colors.codeBackground} !important; }`, // the space below a short file
    // The app has a second set of diff colours, blue and orange, for people who cannot tell red from green. Leave that alone.
    `${root}:not([data-diff-color-scheme="blue-orange"]) { ${list({
      'diff-addition-foreground': p.add, 'diff-deletion-foreground': p.err, 'diff-modified-icon': p.mod, 'diff-added-icon': p.add,
      'diffs-addition-color-override': mark('add'), 'diffs-deletion-color-override': mark('err'), 'diffs-modified-color-override': p.mod,
      'diffs-fg-number-addition-override': p.add, 'diffs-fg-number-deletion-override': p.err,
      'trees-git-added-color-override': p.add, 'trees-git-untracked-color-override': p.add,
      'trees-git-deleted-color-override': p.err, 'trees-git-modified-color-override': p.mod, 'trees-git-renamed-color-override': p.light ? p.renamed : p.type,
    })} }`,
    `${root}:not([data-diff-color-scheme="blue-orange"]) diffs-container { ${list({
      'diff-addition': tint.added, 'diff-deletion': tint.removed,
      'appearance-contrast-boost': '0%', // the app's contrast setting would add more of these tints than they can stand
    })} }`,
    `${root}:not([data-diff-color-scheme="blue-orange"]) diffs-container > * { ${list({ 'diff-addition': p.add, 'diff-deletion': p.err })} }`, // the line counts in its header
    ...(p.light ? lightCss(t, { root, list }) : []),
    ...icons.map(([colour, kinds]) => `${root} svg[data-pierre-icon]:is(${kinds.map((kind) => `[data-icon-token="${kind}"]`).join(',')}) { color: ${colour} !important; }`),
  ].join(' ');
}

/**
 * What only the light themes set. The app draws these parts in gray, black or the browser's blue, or
 * uses one colour role for things that the editor themes tell apart.
 */
function lightCss(t, { root, list }) {
  const { p } = t;
  const pop = popup(t);
  const rule = (selector, vars) => `${selector.split('|').map((part) => `${root} ${part.trim()}`).join(', ')} { ${list(vars)} }`;
  const style = (selector, declarations) => `${selector.split('|').map((part) => `${root} ${part.trim()}`).join(', ')} { ${Object.entries(declarations).map(([k, v]) => `${k}: ${v} !important;`).join(' ')} }`;
  const files = 'aside[style*="--resizable-width"]'; // the file tree beside a file or a diff
  const pressed = '[data-pressed]:is([data-slot=toggle],[data-slot=tooltip-trigger],[data-slot=button]):not([data-variant=segmented]), .chat-markdown-codeblock [aria-pressed=true]';
  const { added, removed, incoming, caution } = washes(t);
  const tints = { warning: caution, destructive: removed, error: removed, success: added, info: incoming, update: incoming };

  // The app has fixed colours for callouts, pull requests, people and projects, pink among them.
  // Each family of them gets one colour for marks and one for text.
  const families = {
    red: [p.err, p.err], orange: [p.warnMark, p.warn], amber: [p.warnMark, p.warn], yellow: [p.warnMark, p.warn],
    lime: [oklch(0.62, 0.15, 134), p.brackets[3]], green: [p.marks.added, p.add], emerald: [p.marks.added, p.add],
    teal: [p.find, p.type], cyan: [p.renamed, p.renamed], sky: [p.fn, p.fn], blue: [p.fn, p.fn],
    indigo: [p.str, p.str], violet: [p.accent, p.kwSmall], purple: [p.accent, p.kwSmall],
    fuchsia: [p.box, p.kwRow], pink: [p.box, p.kwRow], rose: [p.type, p.type],
  };

  return [
    `${root} { ${list({
      ...Object.fromEntries(Object.entries(families).flatMap(([name, [mark, text]]) => [[400, mark], [500, mark], [600, text], [700, mix(text, p.fg, 0.15)]].map(([step, colour]) => [`color-${name}-${step}`, colour]))),
      'app-scrollbar-thumb': alpha(p.accent, 0.35), 'app-scrollbar-thumb-hover': alpha(p.accent, 0.5),
      'read-aloud-block': p.word, 'read-aloud-word': p.sel,
      'contrast-command-highlight': p.selSoft, 'contrast-command-selected': p.hover, // the command palette
    })} accent-color: ${p.accent}; caret-color: ${p.accent}; }`,

    // Selected text is white on deep violet where the browser draws it. The file viewer draws its own
    // selection behind the text and cannot recolour the text, so there it stays pale.
    `${root} :not(.text-transparent, .text-transparent *)::selection { background: ${p.sel}; color: ${p.onDark}; }`,
    `${root} .file-preview-virtualizer diffs-container::selection { background: ${selectedCode(t)}; color: currentcolor; }`,
    // The word that is read aloud looks the same, in a pale block.
    `${root} ::highlight(t3-read-aloud-word) { background: ${p.sel}; color: ${p.onDark}; }`,
    style('[data-read-aloud=word]', { background: p.sel, color: p.onDark }),

    // The command palette, near-white like every other popup, and key labels
    style('[data-slot=command-dialog-popup]', { background: pop }),
    style('[data-slot=command-footer]', { background: p.bar }),
    style('[data-slot=kbd][class*="bg-foreground/"] | [data-slot=command-footer] [data-slot=kbd]', { background: p.hi }),

    // Titles
    style('h1 | h2 | h3.font-semibold | .composer-tiptap :is(h1,h2,h3,h4,h5,h6)', { color: p.title }),
    style('[data-chat-header] h2 | [data-app-sidebar] :is(h2,h3)', { color: p.kwSmall }), // on the darker frame
    style('.text-primary', { color: p.kwSmall }), // small words and icons, often on a tint of the same purple
    style('.text-primary.hover\\:underline', { color: link(p) }), // links
    // Side notes that the app fades until they are hard to read. Those that change under the pointer stay the app's.
    style(['muted-foreground\\/70', 'muted-foreground\\/72', 'muted-foreground\\/75', 'muted-foreground\\/80', 'sidebar-muted-foreground\\/75', 'sidebar-muted-foreground\\/80']
      .map((name) => `.text-${name}:not([class*="hover:text-"])`).join(' | '), { color: p.muted }),
    style('.composer-rich-marker', { opacity: 1 }), // the ** around bold text in the message box

    // The sidebar and the list of settings. What is open is a near-white card with a violet edge, like the
    // open tab. A chat that is not sent yet is a quiet card, where the app has the amber of a warning.
    style('[data-slot=sidebar-menu-button]:not([data-active=true])', { color: p.label }),
    style('[data-slot=sidebar-menu-button][data-active=true]', { background: p.open, color: p.kwSmall }),
    style('[data-slot=sidebar-menu-button][data-active=true]:not(:focus-visible) | [data-sidebar-row][aria-current=page]:not(:focus-visible)', { 'box-shadow': `inset 0 0 0 1px ${p.edge}` }),
    style('[data-sidebar-row^="draft:"]:not([aria-current=page])', { background: mix(p.side, p.hover, 0.5) }),
    style('[data-sidebar-row^="draft:"]:not([aria-current=page]):not(:focus-visible)', { 'box-shadow': `inset 0 0 0 1px ${p.border}` }),
    style('[data-sidebar-row^="draft:"]:not([aria-current=page]):hover', { background: p.hover }),
    style('[data-sidebar-row^="draft:"] svg.lucide', { color: p.kwSmall }),

    // The right panel, as in the editors: tabs and files on the darker frame, the open tab and the
    // path below it on a lighter one, a violet line, and then the code.
    style(`[data-right-panel-tabbar=true] | ${files} | ${files} > .bg-background | ${files} [data-file-browser-panel] | ${files} [data-surface-subheader=true]`, { background: p.side }),
    style(`[data-surface-subheader=true]:not(${files} *)`, { background: p.bar, 'border-bottom': `1px solid ${p.edge}` }),
    style('[data-surface-subheader=true]', { height: '2.5rem', 'min-height': '2.5rem', 'margin-bottom': 0 }), // the app leaves a gap below it instead
    style('[data-right-panel-tab-list] [data-active-tab=true]', { background: p.bar, color: p.kwSmall, 'box-shadow': `inset 0 0 0 1px ${p.edge}` }),
    style('[data-right-panel-tab-list] [data-active-tab=false]', { color: p.label }),
    rule('file-tree-container', {
      'trees-bg-override': 'transparent', 'trees-fg-override': p.label,
      'trees-selected-bg-override': p.open, 'trees-selected-fg-override': p.kwSmall,
      'trees-git-ignored-color-override': p.ignored, 'trees-git-modified-color-override': p.kwSmall, // names on the darker frame
    }),

    // Buttons that are switched on: a violet icon on lavender, a step deeper than a button under the pointer.
    // In a group, where one of the buttons is always on, that one looks like the open tab.
    `${root} :is(${pressed}) { --control-icon-color: ${p.kwRow} !important; background: ${p.selSoft} !important; color: ${p.kwRow} !important; }`,
    `${root} :is(${pressed}):hover { background: ${mix(p.selSoft, p.accent, 0.08)} !important; }`,
    style('[data-slot=toggle-group][data-variant=segmented]', { background: p.side }),
    `${root} [data-variant=segmented][data-pressed] { --control-icon-color: ${p.kwRow} !important; background: ${pop} !important; color: ${p.kwRow} !important; }`,
    style('[data-variant=segmented][data-pressed]:not(:focus-visible)', { 'box-shadow': `inset 0 0 0 1px ${p.edge}` }),

    style('[data-thread-terminal-drawer]', { 'border-top-color': p.edge }),

    // The message box
    rule('[data-slot=composer-shell]', { 'chat-composer-contrast-outline': p.edge }),
    rule('[data-slot=composer-shell]:focus-within', { 'chat-composer-contrast-outline': p.accent }),
    style('[data-slot=composer-shell]:focus-within [data-slot=composer-host]', { 'box-shadow': `0 0 0 3px ${alpha(p.accent, 0.14)}` }),
    rule('.ultrathink-frame', { 'ultrathink-spectrum': `linear-gradient(120deg, ${[p.accent, p.str, p.fn, p.find, p.findLit, p.accent, p.kwRow].join(', ')})` }),

    // The app lays thin layers of red and amber over the violet, which turns pink. These are the tints of the editors.
    ...Object.entries(tints).flatMap(([name, { line, word }]) => [
      style([4, 5, 6, 8, 10, 12].map((n) => `[class~="bg-${name}/${n}"]`).join(' | '), { background: line }),
      style([[14, 15, 16, 18, 20, 25].map((n) => `[class~="bg-${name}/${n}"]`), [8, 10].map((n) => `[class~="hover:bg-${name}/${n}"]:hover`)].flat().join(' | '), { background: word }),
    ]),

    // Edges of empty checkboxes and of switches that are off
    style('[data-slot=checkbox] | [data-slot=radio]', { 'border-color': p.box }),
    style('[data-slot=switch]:not([data-checked])', { background: p.control.fill, 'box-shadow': `inset 0 0 0 1px ${p.box}` }),
    // Solid buttons that are disabled. The app only fades their purple, and they would still look alive.
    style('button:is(.bg-primary,.bg-destructive,.bg-message-action):disabled', { background: p.control.fill, 'border-color': p.control.fill, color: p.lineNo, opacity: 1 }),
    style('.disabled\\:bg-foreground\\/12:disabled', { background: p.control.fill, color: p.dim }),

    // Markdown: code words in teal, code blocks as light cards, quotes with a violet bar
    style('.chat-markdown :not(pre) > code | .composer-tiptap :not(pre) > code', { background: p.hi, color: p.inline }),
    // In your own messages, which are violet, code words get a lighter chip and links a deeper blue.
    style('.user-message-markdown :not(pre) > code', { background: pop, color: p.inline }),
    rule('.user-message-markdown', { 'info-foreground': mix(p.fn, p.fg, 0.12) }),
    style('.chat-markdown .chat-markdown-codeblock | .composer-tiptap .chat-markdown-codeblock | .chat-markdown pre:not(.chat-markdown-codeblock pre)', { background: pop, 'border-color': p.border }),
    style('.chat-markdown blockquote | .composer-tiptap blockquote', { 'border-inline-start-color': p.accent }),
    // An empty box of a task list, which the browser draws in white and gray
    style('.chat-markdown input[type=checkbox]:not(:checked) | .composer-tiptap input[type=checkbox]:not(:checked)', { appearance: 'none', 'min-width': '13px', 'min-height': '13px', border: `1px solid ${p.box}`, 'border-radius': '3px', background: pop }),
    // Links to documents are blue like other links, with the indigo of their kind on the icon.
    rule('[data-slot=context-chip][class*="context-chip-doc-"]', { 'context-chip-ink': 'var(--context-chip-message-ink, var(--context-chip-file))', 'document-icon-stroke': p.str }),

    // The file viewer: the current line, line numbers and pairs of brackets
    rule('diffs-container', {
      'code-foreground': INK, // the code has its own text colour
      'diffs-fg-number-override': p.lineNo, 'diffs-selection-number-fg': p.fg,
      'diffs-editor-bracket-match-bg': p.word, 'diffs-editor-bracket-match-border': p.accent,
    }),
    rule('.file-preview-virtualizer diffs-container', { 'diffs-fg': INK, 'diffs-bg': pop, 'diffs-bg-selection-override': p.line, 'diffs-bg-selection-number-override': p.line, 'diffs-editor-active-line-source-mix': '0%' }),
    // Its search box takes its colours from `diffs-fg` and `diffs-bg`. The one of the diffs has variables of its own.
    rule('[data-search-panel]', { 'diffs-search-panel-bg': pop, 'diffs-search-panel-fg': INK, 'diffs-search-panel-modified': p.accent }),
  ];
}

/** Syntax colours by token name. The app reads them only from a theme that was imported in its settings. */
function syntaxField(p) {
  const all = {
    ...syntax(p),
    foreground: hl(p.fg), // text without a token, which otherwise keeps the app's own black or white
    attribute: hl(p.num), // decorators. HTML attributes share this name, JSX attributes have their own.
    'attribute.jsx': hl(p.type),
  };
  // Leave out the empty fields that Zed's format wants.
  return Object.fromEntries(Object.entries(all).map(([name, style]) => [name, Object.fromEntries(Object.entries(style).filter(([, v]) => v !== null))]));
}

// The token colours of Pierre Dark, and of Pierre Light after T3 Code has darkened it for
// readability. The names say what a colour mostly stands for.
const PIERRE = {
  dark: {
    comment: '#737373',
    string: '#5ecc71',
    escape: '#61d5c0',
    regexp: '#64d1db',
    number: '#68cdf2',      // numbers, true, false
    constant: '#ffd452',    // constants, null, CSS values
    decorator: '#69b1ff',
    keyword: '#ff678d',
    storage: '#d568ea',     // types and classes
    func: '#9d6afb',
    variable: '#ffa359',    // variables and properties
    special: '#ffab16',     // self and this, namespaces, labels
    parameter: '#a3a3a3',
    punctuation: '#636363',
    operator: '#08c0ef',    // operators, CSS pseudo-classes
    property: '#009fff',    // links in Markdown
    tag: '#ff855e',         // tags, headings
    attribute: '#60d199',   // attributes, decorators, CSS class selectors
    plain: '#fafafa',
    plus: '#07c480',
    minus: '#ff2e3f',
    delta: '#ffca00',
  },
  light: {
    comment: '#5c5c5c',
    string: '#106a2b',
    escape: '#0b685b',
    regexp: '#0d6971',
    number: '#0b5267',
    constant: '#735b02',
    decorator: '#0d4c7d',
    keyword: '#b12251',
    storage: '#912ba7',
    func: '#693acf',
    variable: '#8f4e17',
    special: '#7e540e',
    parameter: '#4b4b4b',   // the same colour as punctuation
    punctuation: '#4b4b4b',
    operator: '#006781',
    property: '#00609f',
    tag: '#a43d23',
    attribute: '#0e6944',
    plain: '#0a0a0a',
    plus: '#0e6944',        // the same colour as attributes
    minus: '#b3242c',
    delta: '#735b02',       // the same colour as constants
  },
};

const rgb = (hex) => `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`;

/** Syntax colours for the code blocks in chats and in rendered Markdown. */
function codeCss(p) {
  const pierre = p.light ? PIERRE.light : PIERRE.dark;

  // Matches a token of one of the given colours, a name from PIERRE or a hex code. A token's style
  // reads `color:#FFA359` when the block was rendered from HTML and `color: rgb(255, 163, 89)`
  // when it was rendered while streaming, so the selector matches both.
  const token = (names) => `span:is(${[...new Set(names.map((n) => pierre[n] ?? n))].map((hex) => `[style*="${hex}" i],[style*="${rgb(hex)}"]`).join(',')})`;

  const recolour = (names, colour, { italic, langs = [], after = '', before = '' } = {}) => {
    const scope = `${p.light ? ':root:not(.dark)' : ':root.dark'} ${langs.length ? `.chat-markdown-codeblock:is(${langs.map((l) => `[data-language="${l}" i]`).join(',')}) ` : ''}`;
    const target = `${after && `${token([after])} + `}${token(names)}${before && `:has(+ ${token([before])})`}`;
    const style = italic === undefined ? '' : ` font-style: ${italic ? 'italic' : 'normal'} !important;`;
    return `${scope}.chat-markdown-shiki ${target} { color: ${colour} !important;${style} }`;
  };
  const python = ['python', 'py'], script = ['javascript', 'js', 'jsx', 'mjs', 'typescript', 'ts', 'tsx', 'java', 'php'];
  const css = ['css', 'scss', 'less'], data = ['json', 'jsonc', 'json5', 'yaml', 'yml', 'toml'];
  const markdown = { langs: ['markdown', 'md', 'mdx'] }, diff = { langs: ['diff', 'patch'] };

  return [
    recolour(['comment'], p.comment, { italic: true }),
    recolour(['string'], p.str),
    recolour(['number', 'constant', 'decorator'], p.num),
    recolour(['keyword'], p.kw, { italic: true }),
    recolour(['tag'], p.kw),
    recolour(['func'], p.fn),
    recolour(['storage', 'attribute', 'escape', 'regexp'], p.type),
    recolour(['variable', 'special', 'plain', 'property'], p.fg),
    ...(p.light ? [] : [recolour(['parameter'], p.fg, { italic: true })]), // in light a parameter looks like punctuation
    recolour(['punctuation', 'operator'], p.punct),
    // Where one Pierre colour means something else in a language, that language gets its own rule.
    recolour(['special'], p.fg, { italic: true, langs: [...python, ...script] }), // self and this
    recolour(['attribute'], p.num, { langs: python }),                            // decorators
    recolour(['variable'], p.kw, { langs: [...data, ...css] }),                   // property names
    recolour(['attribute'], p.fn, { langs: css }),                                // class selectors
    recolour(['tag'], p.title, markdown),                                         // headings
    recolour(['func', 'property'], link(p), markdown),                            // links
    recolour(['keyword'], p.str, { ...markdown, italic: false }),                 // their addresses
    recolour(['attribute', p.num], p.type, diff),                                 // the @@ line, also in an imported theme
    recolour(['plus'], p.add, { ...diff, after: 'keyword' }),                     // the sign of a line comes first, as a keyword
    recolour(['keyword'], p.add, { ...diff, before: 'plus', italic: false }),
    recolour(['minus'], p.err, diff),
    recolour(['keyword'], p.err, { ...diff, before: 'minus', italic: false }),
  ].join(' ');
}

export function build() {
  for (const t of THEMES) {
    const colors = roles(t);
    write(`t3code/${t.id}.json`, {
      version: 1,
      name: t.name,
      appearance: t.appearance,
      canvas: colors.canvas,
      accent: colors.accent,
      colors,
      syntax: { [t.appearance]: syntaxField(t.p) },
      css: `${interfaceCss(t, colors)} ${codeCss(t.p)}`,
    });
  }
}
