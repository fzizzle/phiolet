// Generates the VS Code extension: vscode/package.json and vscode/themes/.
// vscode/icon.png comes from the logo and is made by hand after a logo change:
//   rsvg-convert -w 256 -h 256 assets/icon.svg -o vscode/icon.png

import { PROJECT, THEMES, theme, write } from './common.mjs';
import { ansi, alpha, contrast, mix, oklch } from './palette.mjs';

const NONE = '#00000000';
const CODE = ['fg', 'punct', 'comment', 'kw', 'fn', 'str', 'type', 'num'];

/** The first step from `from` to `to` that reaches the contrast `min` on `bg`, or `to` if none does. */
function readable(from, to, bg, min = 4.5) {
  for (let t = 0; t < 1; t += 0.05) if (contrast(mix(from, to, t), bg) >= min) return mix(from, to, t);
  return to;
}

/**
 * A translucent colour that looks like `target` where it is drawn on `base`, as near as the opacity
 * allows. VS Code draws highlights over the selection, so an opaque one would hide it.
 */
export function veil(target, base, opacity = 0.6) {
  const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const to = channels(target);
  const c = channels(base).map((v, i) => Math.min(255, Math.max(0, Math.round(v + (to[i] - v) / opacity))));
  return alpha('#' + c.map((v) => v.toString(16).padStart(2, '0')).join(''), opacity);
}

/**
 * The backgrounds of added, removed and incoming lines, and the stronger one of the changed words
 * in them. They change the hue of the background and hardly its lightness: a layer of the status
 * colour itself would be bright in the dark themes and take the contrast away from the code, and red
 * on a violet page would turn pink. scripts/zed.mjs uses them as well.
 */
function wash({ L, p }, hue, [step, chroma, wordHue = hue] = [0.042, 0.09], [drop, lineChroma] = [0.009, 0.034]) {
  if (p.light) { const page = Math.max(L, 0.94); return { line: oklch(page - drop, lineChroma, hue), word: oklch(page - step, chroma, wordHue) }; } // Haze gets paler ones than its page asks for
  let lift = 0.1, word;
  do { word = oklch(L + lift, 0.075, hue); lift -= 0.005; } while (CODE.some((k) => contrast(p[k], word) < 4.5));
  return { line: oklch(L + 0.03, 0.04, hue), word };
}

/**
 * Green for added, red for removed, blue for incoming, amber for a warning. Search matches are teal in
 * light and amber in dark. In light the red pair is a peach, to stay clear of pink. Its line is pale so
 * that the changed words stand out from it as clearly as in the green pair. The amber is paler than the
 * others, because it lies under the line where the debugger has stopped.
 */
export const washes = (t) => {
  const { light } = t.p;
  return {
    added: light ? wash(t, 150, [0.038, 0.076], [0.008, 0.029]) : wash(t, 150),
    removed: light ? wash(t, 51, [0.054, 0.05, 46], [0.0115, 0.0205]) : wash(t, 25),
    incoming: wash(t, 250),
    caution: light ? wash(t, 85, [0.025, 0.07]) : wash(t, 85),
    match: wash(t, light ? 195 : 85, [0.05, 0.07]),
  };
};

function vscodeColors(t) {
  const { p } = t;
  const a = ansi(p);
  const white = '#ffffff';
  const pop = p.pop ?? p.side, row = p.selSoft ?? p.hi;
  const bar = p.light ? p.accent : p.muted; // scrollbars and active indent guides, drawn translucent
  // VS Code does not recolour a selection (editor.selectionForeground only works in high-contrast
  // themes) or same-word highlights, so in the light themes these stay pale. A violet outline marks the
  // same word, faint so that the selection stays the first thing you see, and a solid one the matching
  // brackets.
  const sel = p.selCode ?? p.sel;
  const blue = p.light ? p.fn : p.kw; // links stay blue in both modes
  const info = p.info ?? blue;
  const hint = readable(p.dim, p.muted, p.hi); // code lenses, and ghost text in the dark themes
  // The same word elsewhere. In light it is a thin layer of the selection colour, which changes nothing
  // where it lies on the selection itself.
  const word = p.light ? alpha(sel, 0.48) : alpha(p.sel, 0.5);
  // The same word, matching brackets and similar places in the scrollbar and the minimap. In light they
  // are a pale violet, because the full purple there marks changes.
  const spot = (opacity, light) => alpha(p.focus, p.light ? light : opacity);
  const brackets = p.brackets ?? [p.kw, p.fn, p.type, p.str, p.num];
  const warnMark = p.warnMark ?? p.warn;
  const shadow = p.light ? '#32287a2b' : '#00000066';
  const { added, removed, incoming, caution, match: found } = washes(t);
  // Search matches: amber in the dark themes, teal in the light ones. One background has to work with
  // every text: the editor recolours a match, but the Search view, the peek view and the list of
  // references keep their own colours on it. The two text colours are the same because VS Code
  // swapped them until 1.145.
  const match = veil(found.word, p.bg);
  const matchBorder = alpha(p.find ?? p.warn, 0.45);
  const current = p.findLit ?? oklch(0.5, 0.1, 82), currentBorder = p.findCur ?? p.warn;
  // The terminal keeps its ANSI colours even on the current match. Distinguish it by its border.
  const currentSoft = alpha(p.light ? found.line : current, 0.95);
  const staged = (c) => mix(c, p.bg, p.light ? 0.25 : 0.45);
  return {
    focusBorder: p.focus,
    foreground: p.fg,
    disabledForeground: p.dim,
    descriptionForeground: p.label ?? p.muted,
    errorForeground: p.err,
    strongForeground: p.fg,
    'icon.foreground': p.punct,
    'selection.background': sel,
    'widget.shadow': shadow,
    'sash.hoverBorder': p.focus,

    'textLink.foreground': blue,
    'textLink.activeForeground': p.type,
    'textPreformat.foreground': p.inline ?? p.title,
    'textPreformat.background': p.hi,
    'textBlockQuote.background': p.side,
    'textBlockQuote.border': p.border,
    'textCodeBlock.background': p.side,
    'textSeparator.foreground': p.border,

    'button.background': p.button,
    'button.foreground': white,
    'button.hoverBackground': p.buttonHover,
    'button.secondaryBackground': p.control?.fill ?? p.hi,
    'button.secondaryForeground': p.fg,
    'button.secondaryHoverBackground': p.control?.hover ?? p.active,
    ...(p.light ? { 'button.secondaryBorder': p.muted } : {}),
    'toolbar.hoverBackground': p.active,
    'toolbar.activeBackground': p.border,
    'checkbox.background': p.light ? pop : p.side,
    'checkbox.border': p.box ?? p.border,
    'checkbox.foreground': p.fg,

    'input.background': pop,
    'input.foreground': p.fg,
    'input.border': p.fieldEdge ?? p.border,
    'input.placeholderForeground': readable(p.dim, p.muted, pop),
    'inputOption.activeBackground': alpha(p.focus, 0.35),
    'inputOption.activeBorder': p.focus,
    'inputOption.activeForeground': p.fg,
    'inputOption.hoverBackground': p.active,
    'inputValidation.errorBackground': p.side,
    'inputValidation.errorBorder': p.err,
    'inputValidation.warningBackground': p.side,
    'inputValidation.warningBorder': warnMark,
    'inputValidation.infoBackground': p.side,
    'inputValidation.infoBorder': info,
    'dropdown.background': pop,
    'dropdown.foreground': p.fg,
    'dropdown.border': p.fieldEdge ?? p.border,
    'dropdown.listBackground': pop,

    // The count beside a filtered folder has the background of a filter match and the text colour of a
    // badge, so the badges of the light themes have dark text.
    'badge.background': p.badge ?? p.button,
    'badge.foreground': p.fg,
    'progressBar.background': p.accent,

    'scrollbar.shadow': NONE,
    'scrollbarSlider.background': alpha(bar, 0.2),
    'scrollbarSlider.hoverBackground': alpha(bar, 0.35),
    'scrollbarSlider.activeBackground': alpha(bar, 0.5),

    'list.activeSelectionBackground': row,
    'list.activeSelectionForeground': p.fg,
    'list.inactiveSelectionBackground': p.open ?? row, // the open file. Git colours stay on this row, so it is lit in the light themes
    'list.inactiveSelectionForeground': p.fg,
    'list.hoverBackground': p.hover,
    'list.hoverForeground': p.fg,
    'list.focusBackground': row,
    'list.focusForeground': p.fg,
    'list.focusOutline': p.focus,
    'list.highlightForeground': p.kw,
    'list.focusHighlightForeground': p.kwRow ?? blue,
    'list.deemphasizedForeground': p.label ?? p.muted,
    'list.invalidItemForeground': p.err,
    'list.filterMatchBackground': match,
    'list.filterMatchBorder': matchBorder,
    'list.errorForeground': p.err,
    'list.warningForeground': p.warn,
    'list.dropBackground': alpha(sel, 0.6),
    'listFilterWidget.background': pop,
    'listFilterWidget.outline': p.focus,
    'listFilterWidget.noMatchesOutline': p.err,
    'tree.indentGuidesStroke': p.border,
    'tree.tableColumnsBorder': p.border,

    'activityBar.background': p.side,
    'activityBar.foreground': p.fg,
    'activityBar.inactiveForeground': p.light ? p.muted : readable(p.dim, p.muted, p.side),
    'activityBar.border': p.border,
    'activityBar.activeBorder': p.accent,
    'activityBarBadge.background': p.button,
    'activityBarBadge.foreground': white,
    'activityBarTop.foreground': p.fg,
    'activityBarTop.inactiveForeground': p.muted,
    'activityBarTop.activeBorder': p.accent,
    'activityBarTop.dropBorder': p.accent,
    'activityErrorBadge.background': p.err,
    'activityErrorBadge.foreground': p.bg,
    'activityWarningBadge.background': p.warn,
    'activityWarningBadge.foreground': p.bg,
    'profileBadge.background': p.button,
    'profileBadge.foreground': white,

    'sideBar.background': p.side,
    'sideBar.foreground': p.label ?? p.muted,
    'sideBar.border': p.border,
    'sideBarTitle.foreground': p.muted,
    'sideBarSectionHeader.background': p.side,
    'sideBarSectionHeader.foreground': p.fg,
    'sideBarSectionHeader.border': p.border,
    'sideBar.dropBackground': alpha(p.focus, 0.25),

    'editorGroup.border': p.border,
    'editor.border': p.border,
    'surface.border': p.border, // the frames around the panels in the newer layout of VS Code
    'editorGroup.dropBackground': alpha(p.focus, 0.25),
    'editorGroupHeader.tabsBackground': p.side,
    'editorGroupHeader.tabsBorder': p.border,
    'editorGroupHeader.noTabsBackground': p.side,
    ...(p.light ? { 'editorGroupHeader.border': p.edge } : {}), // below the bar with the path, which is almost as light as the current line
    'tab.activeBackground': p.bar ?? p.bg,
    'tab.activeForeground': p.fg,
    'tab.activeBorderTop': p.accent,
    ...(p.light ? { 'tab.activeBorder': p.bar, 'tab.unfocusedActiveBorder': p.bar } : {}), // covers the line below the tabs, so that the open tab runs into the bar with its path
    'tab.inactiveBackground': p.side,
    'tab.inactiveForeground': p.label ?? p.muted,
    'tab.border': p.border,
    'tab.hoverBackground': p.hover,
    'tab.unfocusedActiveBorderTop': alpha(p.accent, 0.5),
    'tab.unfocusedActiveForeground': p.light ? p.punct : p.muted,
    'tab.unfocusedInactiveForeground': p.light ? p.muted : readable(p.dim, p.muted, p.side),
    'tab.activeModifiedBorder': p.mod,
    'tab.inactiveModifiedBorder': alpha(p.mod, 0.5),
    'tab.unfocusedActiveModifiedBorder': alpha(p.mod, 0.5),
    'tab.unfocusedInactiveModifiedBorder': alpha(p.mod, 0.5),
    'tab.lastPinnedBorder': p.border,

    'editor.background': p.bg,
    'editor.foreground': p.fg,
    'editorLineNumber.foreground': p.lineNo ?? p.muted,
    'editorLineNumber.activeForeground': p.fg,
    ...(p.light ? { 'editorLineNumber.dimmedForeground': p.dim } : {}), // the empty last line
    'editorCursor.foreground': p.accent,
    'editor.selectionBackground': sel,
    'editor.inactiveSelectionBackground': p.selIdle ?? alpha(sel, 0.6),
    'editor.selectionHighlightBackground': word,
    'editor.wordHighlightBackground': word,
    'editor.wordHighlightStrongBackground': p.light ? alpha(sel, 0.64) : alpha(p.sel, 0.75),
    ...(p.light ? {
      'editor.selectionHighlightBorder': alpha(p.accent, 0.25),
      'editor.wordHighlightBorder': alpha(p.accent, 0.25),
      'editor.wordHighlightTextBorder': alpha(p.accent, 0.25),
      'editor.wordHighlightStrongBorder': alpha(p.accent, 0.8), // where the word is written to
    } : {}),
    'editor.symbolHighlightBackground': p.light ? veil(p.wordStrong, p.bg) : alpha(p.sel, 0.75),
    'editor.hoverHighlightBackground': p.light ? veil(p.word, p.bg, 0.75) : word,
    'editor.findMatchBackground': current,
    'editor.findMatchForeground': p.fg,
    'editor.findMatchBorder': currentBorder,
    'editor.findMatchHighlightBackground': match,
    'editor.findMatchHighlightForeground': p.fg,
    'editor.findMatchHighlightBorder': matchBorder,
    'editor.findRangeHighlightBackground': alpha(p.word ?? p.sel, p.light ? 0.6 : 0.3),
    'searchEditor.findMatchBackground': match,
    'searchEditor.findMatchBorder': matchBorder,
    'editor.linkedEditingBackground': alpha(p.focus, 0.25),
    'editor.snippetTabstopHighlightBackground': alpha(p.focus, 0.2),
    'editor.snippetFinalTabstopHighlightBorder': p.focus,
    'editor.foldPlaceholderForeground': p.muted,
    'editor.compositionBorder': p.fg,
    'editor.inlineValuesForeground': p.muted,
    'editor.inlineValuesBackground': alpha(p.hi, 0.8),
    'editor.lineHighlightBackground': p.line ?? p.hi,
    'editor.lineHighlightBorder': NONE,
    'editor.rangeHighlightBackground': alpha(p.line ?? p.hi, p.light ? 0.9 : 0.6), // also the line of the current search match
    'editorLink.activeForeground': blue,
    'editorWhitespace.foreground': alpha(p.muted, 0.3),
    'editorIndentGuide.background1': alpha(p.border, 0.7),
    'editorIndentGuide.activeBackground1': alpha(bar, 0.5),
    'editorRuler.foreground': p.border,
    'editorCodeLens.foreground': hint,
    'editorLightBulb.foreground': p.accent,
    'editorLightBulbAi.foreground': p.accent,
    'editorLightBulbAutoFix.foreground': p.accent,
    ...(p.light ? {
      'editorBracketMatch.background': p.selSoft,
      'editorBracketMatch.foreground': p.fg,
      'editorBracketMatch.border': p.accent,
    } : {
      'editorBracketMatch.background': alpha(p.sel, 0.6),
      'editorBracketMatch.border': alpha(p.focus, 0.8),
    }),
    'editorBracketHighlight.foreground1': brackets[0],
    'editorBracketHighlight.foreground2': brackets[1],
    'editorBracketHighlight.foreground3': brackets[2],
    'editorBracketHighlight.foreground4': brackets[3],
    'editorBracketHighlight.foreground5': brackets[4],
    'editorBracketHighlight.foreground6': p.punct,
    'editorBracketHighlight.unexpectedBracket.foreground': p.err,
    'editorOverviewRuler.border': NONE,
    'editorOverviewRuler.errorForeground': p.err,
    'editorOverviewRuler.warningForeground': warnMark,
    'editorOverviewRuler.infoForeground': info,
    'editorOverviewRuler.findMatchForeground': alpha(p.find ?? p.warn, 0.7),
    'editorOverviewRuler.bracketMatchForeground': spot(0.7, 0.55),
    'editorOverviewRuler.rangeHighlightForeground': spot(0.7, 0.55),
    'editorOverviewRuler.selectionHighlightForeground': spot(0.7, 0.55),
    'editorOverviewRuler.wordHighlightForeground': spot(0.7, 0.55),
    'editorOverviewRuler.wordHighlightStrongForeground': spot(0.9, 0.7),
    'editorOverviewRuler.wordHighlightTextForeground': spot(0.7, 0.55),
    'editorOverviewRuler.currentContentForeground': alpha(p.add, 0.6),
    'editorOverviewRuler.incomingContentForeground': alpha(blue, 0.6),
    'editorOverviewRuler.commonContentForeground': alpha(p.muted, 0.4),
    'editorOverviewRuler.commentForeground': p.border,
    'editorOverviewRuler.addedForeground': p.add,
    'editorOverviewRuler.modifiedForeground': p.mod,
    'editorOverviewRuler.deletedForeground': p.err,
    'editorError.foreground': p.err,
    'editorWarning.foreground': warnMark,
    'editorInfo.foreground': info,
    'editorHint.foreground': p.muted,
    'editorMarkerNavigationError.headerBackground': veil(removed.line, p.bg),
    'editorMarkerNavigationWarning.headerBackground': veil(caution.line, p.bg),
    'editorMarkerNavigationInfo.headerBackground': veil(incoming.line, p.bg),
    'editorGutter.background': p.bg,
    'editorGutter.addedBackground': p.add,
    'editorGutter.modifiedBackground': p.mod,
    'editorGutter.deletedBackground': p.err,
    'editorGutter.addedSecondaryBackground': staged(p.add),
    'editorGutter.modifiedSecondaryBackground': staged(p.mod),
    'editorGutter.deletedSecondaryBackground': staged(p.err),
    'editorGutter.itemBackground': p.active,
    'editorGutter.commentRangeForeground': p.border,
    'editorGutter.foldingControlForeground': p.muted,
    'editorInlayHint.foreground': p.muted,
    'editorInlayHint.background': alpha(p.hi, 0.8),
    'editorGhostText.foreground': p.ghost ?? hint,
    'editorUnnecessaryCode.opacity': '#000000aa', // unused code, which VS Code fades more in light themes
    'editorWidget.background': pop,
    'editorWidget.foreground': p.fg,
    'editorWidget.border': p.border,
    'editorSuggestWidget.background': pop,
    'editorSuggestWidget.border': p.border,
    'editorSuggestWidget.foreground': p.fg,
    'editorSuggestWidget.selectedBackground': row,
    'editorSuggestWidget.highlightForeground': p.kw,
    'editorSuggestWidget.focusHighlightForeground': p.kwRow ?? blue,
    'editorHoverWidget.background': pop,
    'editorHoverWidget.border': p.border,
    'editorHoverWidget.statusBarBackground': p.side,
    'simpleFindWidget.sashBorder': p.border,
    'editorStickyScroll.background': p.bg,
    // The headers that stay at the top while you scroll. In light a line and a shadow set them apart from the code.
    ...(p.light ? {
      'editorStickyScroll.border': p.border,
      'editorStickyScroll.shadow': shadow,
      'sideBarStickyScroll.border': p.border,
      'panelStickyScroll.border': p.border,
      'terminalStickyScroll.border': p.border,
    } : {}),
    'editorStickyScrollHover.background': p.hi,

    'diffEditor.insertedLineBackground': veil(added.line, p.bg),
    'diffEditor.insertedTextBackground': veil(added.word, added.line),
    'diffEditor.removedLineBackground': veil(removed.line, p.bg),
    'diffEditor.removedTextBackground': veil(removed.word, removed.line),
    'diffEditorOverview.insertedForeground': p.marks?.added ?? alpha(p.add, 0.6),
    'diffEditorOverview.removedForeground': p.marks?.removed ?? alpha(p.err, 0.6),
    'diffEditor.diagonalFill': p.light ? alpha(p.border, 0.6) : p.border, // the gap beside added lines
    'diffEditor.move.border': p.border,
    'diffEditor.moveActive.border': p.focus,
    'diffEditor.unchangedCodeBackground': alpha(p.side, 0.5),
    'diffEditor.unchangedRegionShadow': p.border,
    'multiDiffEditor.headerBackground': p.side,
    'multiDiffEditor.border': p.border,
    'inlineEdit.gutterIndicator.background': alpha(p.side, 0.5),
    'inlineEdit.originalBorder': alpha(p.err, 0.4),
    'inlineEdit.modifiedBorder': alpha(p.add, 0.4),

    'peekView.border': p.focus,
    'peekViewEditor.background': p.side,
    'peekViewEditorGutter.background': p.side,
    'peekViewResult.background': p.side,
    'peekViewTitle.background': p.side,
    'peekViewTitleLabel.foreground': p.fg,
    'peekViewTitleDescription.foreground': p.muted,
    'peekViewResult.selectionBackground': row,
    'peekViewResult.selectionForeground': p.fg,
    'peekViewResult.fileForeground': p.fg,
    'peekViewResult.lineForeground': p.muted,
    'peekViewEditor.matchHighlightBackground': match,
    'peekViewEditor.matchHighlightBorder': matchBorder,
    'peekViewResult.matchHighlightBackground': match,

    'merge.currentHeaderBackground': veil(added.word, p.bg),
    'merge.currentContentBackground': veil(added.line, p.bg),
    'merge.incomingHeaderBackground': veil(incoming.word, p.bg),
    'merge.incomingContentBackground': veil(incoming.line, p.bg),
    'merge.commonHeaderBackground': alpha(p.muted, 0.2),
    'merge.commonContentBackground': alpha(p.muted, 0.08),
    'mergeEditor.change.background': veil(added.line, p.bg),
    'mergeEditor.change.word.background': veil(added.word, added.line),
    'mergeEditor.changeBase.background': veil(removed.line, p.bg),
    'mergeEditor.changeBase.word.background': veil(removed.word, removed.line),
    'mergeEditor.conflictingLines.background': alpha(p.warn, 0.1),
    'mergeEditor.conflict.unhandledFocused.border': p.warn,
    'mergeEditor.conflict.unhandledUnfocused.border': alpha(p.warn, 0.5),
    'mergeEditor.conflict.handledFocused.border': p.focus,
    'mergeEditor.conflict.handledUnfocused.border': p.border,
    'mergeEditor.conflict.unhandled.minimapOverViewRuler': p.warn,
    'mergeEditor.conflict.handled.minimapOverViewRuler': p.muted,

    'panel.background': p.side,
    'panel.border': p.border,
    'panelTitle.activeForeground': p.fg,
    'panelTitle.activeBorder': p.accent,
    'panelTitle.inactiveForeground': p.muted,
    'panelInput.border': p.border,
    'panelSection.dropBackground': alpha(p.focus, 0.25),
    'panelSectionHeader.background': p.hi,

    'statusBar.background': p.side,
    'statusBar.foreground': p.muted,
    'statusBar.border': p.border,
    'statusBar.noFolderBackground': p.side,
    'statusBar.debuggingBackground': p.button,
    'statusBar.debuggingForeground': white,
    'statusBarItem.hoverBackground': p.light ? p.hover : p.hi,
    'statusBarItem.compactHoverBackground': p.active,
    'statusBarItem.prominentBackground': p.button,
    'statusBarItem.prominentForeground': white,
    'statusBarItem.prominentHoverBackground': p.buttonHover,
    'statusBarItem.prominentHoverForeground': white,
    'statusBarItem.remoteBackground': p.button,
    'statusBarItem.remoteForeground': white,
    'statusBarItem.errorBackground': p.side,
    'statusBarItem.errorForeground': p.err,
    'statusBarItem.warningBackground': p.side,
    'statusBarItem.warningForeground': p.warn,
    'statusBarItem.offlineBackground': p.side,
    'statusBarItem.offlineForeground': p.err,

    'banner.background': p.button,
    'banner.foreground': white,
    'banner.iconForeground': white,

    'titleBar.activeBackground': p.side,
    'titleBar.activeForeground': p.fg,
    'titleBar.inactiveBackground': p.side,
    'titleBar.inactiveForeground': p.light ? mix(p.fg, p.punct, 0.35) : p.muted, // VS Code fades the title bar of an inactive window to 60 percent
    'titleBar.border': p.border,

    'menu.background': pop,
    'menu.foreground': p.fg,
    'menu.selectionBackground': row,
    'menu.selectionForeground': p.fg,
    'menu.separatorBackground': p.border,
    'menu.border': p.border,
    'menubar.selectionBackground': p.light ? p.active : p.hi,

    'commandCenter.background': p.bg,
    'commandCenter.border': p.border,
    'commandCenter.activeBackground': p.hi,
    'commandCenter.activeBorder': p.focus,
    'quickInput.background': pop,
    'quickInput.foreground': p.fg,
    'quickInputList.focusBackground': row,
    'quickInputList.focusForeground': p.fg,
    'quickInputTitle.background': p.side,
    'pickerGroup.foreground': p.title,
    'pickerGroup.border': p.border,

    'notifications.background': pop,
    'notifications.foreground': p.fg,
    'notifications.border': p.border,
    'notificationCenterHeader.background': p.side,
    'notificationToast.border': p.border,
    'notificationsErrorIcon.foreground': p.err,
    'notificationsWarningIcon.foreground': warnMark,
    'notificationsInfoIcon.foreground': info,

    'breadcrumb.background': p.bar ?? p.bg,
    'breadcrumb.foreground': p.muted,
    'breadcrumb.focusForeground': p.fg,
    'breadcrumb.activeSelectionForeground': p.fg,
    'breadcrumbPicker.background': pop,

    'gitDecoration.addedResourceForeground': p.add,
    'gitDecoration.untrackedResourceForeground': p.add,
    'gitDecoration.modifiedResourceForeground': p.kwSmall ?? p.mod,
    'gitDecoration.stageModifiedResourceForeground': p.kwSmall ?? p.mod,
    'gitDecoration.deletedResourceForeground': p.err,
    'gitDecoration.stageDeletedResourceForeground': p.err,
    'gitDecoration.conflictingResourceForeground': p.warn,
    'gitDecoration.renamedResourceForeground': p.renamed ?? p.type,
    'gitDecoration.submoduleResourceForeground': blue,
    'gitDecoration.ignoredResourceForeground': p.ignored ?? readable(p.dim, p.muted, p.side),

    // the first lanes differ from the colours of the current and the remote branch
    'scmGraph.foreground1': p.type,
    'scmGraph.foreground2': p.num,
    'scmGraph.foreground3': p.str,
    'scmGraph.foreground4': p.title,
    'scmGraph.foreground5': blue,
    'scmGraph.historyItemRefColor': p.kw, // the current branch: blue in dark, purple in light
    'scmGraph.historyItemRemoteRefColor': p.fn,
    'scmGraph.historyItemBaseRefColor': p.str,
    'scmGraph.historyItemHoverLabelForeground': p.light ? white : p.bg,
    'scmGraph.historyItemHoverDefaultLabelForeground': white,
    'scmGraph.historyItemHoverDefaultLabelBackground': p.button,
    'scmGraph.historyItemHoverAdditionsForeground': p.add,
    'scmGraph.historyItemHoverDeletionsForeground': p.err,

    'terminal.background': p.side,
    'terminal.foreground': p.fg,
    'terminal.selectionBackground': p.selVeil ?? p.sel,
    'terminalCursor.foreground': p.accent,
    'terminal.ansiBlack': a.black,
    'terminal.ansiRed': a.red,
    'terminal.ansiGreen': a.green,
    'terminal.ansiYellow': a.yellow,
    'terminal.ansiBlue': a.blue,
    'terminal.ansiMagenta': a.magenta,
    'terminal.ansiCyan': a.cyan,
    'terminal.ansiWhite': a.white,
    'terminal.ansiBrightBlack': a.brightBlack,
    'terminal.ansiBrightRed': a.brightRed,
    'terminal.ansiBrightGreen': a.brightGreen,
    'terminal.ansiBrightYellow': a.brightYellow,
    'terminal.ansiBrightBlue': a.brightBlue,
    'terminal.ansiBrightMagenta': a.brightMagenta,
    'terminal.ansiBrightCyan': a.brightCyan,
    'terminal.ansiBrightWhite': a.brightWhite,
    'terminal.findMatchBackground': currentSoft,
    'terminal.findMatchBorder': currentBorder,
    'terminal.findMatchHighlightBackground': p.light ? veil(found.line, p.side) : match,
    'terminal.findMatchHighlightBorder': p.find ?? matchBorder,
    'terminal.initialHintForeground': readable(p.dim, p.muted, p.side),
    'terminal.dropBackground': alpha(p.focus, 0.25),
    'terminalCommandDecoration.defaultBackground': p.muted,
    'terminalCommandDecoration.successBackground': p.add,
    'terminalCommandDecoration.errorBackground': p.err,
    'terminalCommandGuide.foreground': p.border,
    'terminalOverviewRuler.cursorForeground': p.accent,
    'terminalOverviewRuler.findMatchForeground': alpha(p.find ?? p.warn, 0.7),
    'terminalStickyScrollHover.background': p.hi,

    'minimap.background': p.bg,
    'minimap.selectionHighlight': alpha(p.sel, 0.8),
    'minimap.selectionOccurrenceHighlight': spot(0.5, 0.5),
    'minimap.findMatchHighlight': alpha(p.find ?? p.warn, p.light ? 0.8 : 0.6),
    'minimap.errorHighlight': p.err,
    'minimap.warningHighlight': warnMark,
    'minimapGutter.addedBackground': p.add,
    'minimapGutter.modifiedBackground': p.mod,
    'minimapGutter.deletedBackground': p.err,
    'minimapSlider.background': alpha(bar, 0.15),
    'minimapSlider.hoverBackground': alpha(bar, 0.25),
    'minimapSlider.activeBackground': alpha(bar, 0.35),

    'settings.headerForeground': p.fg,
    'settings.modifiedItemIndicator': p.mod,
    'keybindingLabel.background': p.hi,
    'keybindingLabel.foreground': p.fg,
    'keybindingLabel.border': p.border,
    'keybindingLabel.bottomBorder': p.border,
    'welcomePage.tileBackground': p.side,
    'welcomePage.tileHoverBackground': p.hover,
    'welcomePage.tileBorder': p.border,
    'walkthrough.stepTitle.foreground': p.fg,
    'walkThrough.embeddedEditorBackground': p.side,
    'extensionIcon.starForeground': p.accent,
    'extensionIcon.preReleaseForeground': p.type,
    'extensionIcon.sponsorForeground': p.fn,
    'extensionIcon.privateForeground': p.muted,
    'mcpIcon.starForeground': p.accent,

    'debugToolBar.background': p.side,
    'editor.stackFrameHighlightBackground': veil(caution.word, p.bg),
    'editor.focusedStackFrameHighlightBackground': veil(added.word, p.bg),
    'debugIcon.breakpointForeground': p.err,
    'debugIcon.breakpointDisabledForeground': p.dim,
    'debugIcon.breakpointUnverifiedForeground': p.dim,
    'debugIcon.breakpointCurrentStackframeForeground': p.warn,
    'debugIcon.breakpointStackframeForeground': p.add,
    'debugIcon.startForeground': p.add,
    'debugIcon.continueForeground': p.add,
    'debugIcon.restartForeground': p.add,
    'debugIcon.stopForeground': p.err,
    'debugIcon.disconnectForeground': p.err,
    'debugIcon.pauseForeground': blue,
    'debugIcon.stepOverForeground': blue,
    'debugIcon.stepIntoForeground': blue,
    'debugIcon.stepOutForeground': blue,
    'debugIcon.stepBackForeground': blue,
    'debugTokenExpression.name': p.fg,
    'debugTokenExpression.value': p.muted,
    'debugTokenExpression.string': p.str,
    'debugTokenExpression.number': p.num,
    'debugTokenExpression.boolean': p.num,
    'debugTokenExpression.type': p.type,
    'debugTokenExpression.error': p.err,
    'debugView.valueChangedHighlight': p.focus,
    'debugView.stateLabelBackground': p.active,
    'debugView.stateLabelForeground': p.fg,
    'debugView.exceptionLabelBackground': p.err,
    'debugView.exceptionLabelForeground': p.bg,
    'debugExceptionWidget.background': p.side,
    'debugExceptionWidget.border': p.err,
    'testing.iconPassed': p.add,
    'testing.iconFailed': p.err,
    'testing.iconQueued': p.warn,
    'testing.iconUnset': p.muted,
    'testing.iconSkipped': p.muted,

    'charts.red': p.err,
    'charts.orange': mix(p.err, p.warn, 0.5),
    'charts.yellow': p.warn,
    'charts.green': p.num,
    'charts.blue': blue,
    'charts.purple': p.title,
    'chart.line': p.accent,
    'chart.axis': alpha(p.muted, 0.5),
    'chart.guide': alpha(p.muted, 0.2),
    'markdownAlert.note.foreground': info,
    'markdownAlert.tip.foreground': p.num,
    'markdownAlert.important.foreground': p.title,
    'markdownAlert.warning.foreground': p.warn,
    'markdownAlert.caution.foreground': p.err,

    'chat.requestBorder': p.border,
    'chat.requestCodeBorder': alpha(p.border, 0.9),
    'chat.slashCommandBackground': alpha(p.focus, 0.25),
    'chat.slashCommandForeground': p.fg,
    'chat.avatarBackground': p.hi,
    'chat.checkpointSeparator': p.border,
    'chat.editedFileForeground': p.mod,
    'chat.linesAddedForeground': p.add,
    'chat.linesRemovedForeground': p.err,
    'chat.findMatchHighlightBackground': match,
    'chat.findMatchBackground': currentSoft,
    'chat.thinkingShimmer': p.accent,
    'chat.workingProgressStableIconForeground': p.accent,
    'chat.workingProgressInsidersIconForeground': p.accent,
    'chat.sessionStateIndicator.unvisitedBorder': p.accent,
    'chat.mcpCompatibilityWarningForeground': p.warn,
    'agentsVoice.speakingForeground': p.accent,
    'agentsVoice.speakingBackground': alpha(p.accent, 0.08),
    'agentSessionNeedsInput.foreground': p.warn,
    'agentsCIBanner.border': p.warn,
    'agentsCIBanner.iconForeground': p.warn,
    'agentsCIBanner.buttonBackground': p.button,
    'agentsCIBanner.buttonForeground': white,
    'agentsCIBanner.buttonHoverBackground': p.buttonHover,
    'agentsMobileDiff.addedForeground': p.add,
    'agentsMobileDiff.deletedForeground': p.err,

    'notebook.cellBorderColor': p.border,
    'notebook.focusedCellBorder': p.focus,
    'notebook.cellEditorBackground': p.side,
    'notebook.cellToolbarSeparator': p.border,
    'notebook.cellStatusBarItemHoverBackground': p.active,
    'notebook.symbolHighlightBackground': alpha(p.focus, 0.15),
    'notebookStatusSuccessIcon.foreground': p.add,
    'notebookEditorOverviewRuler.runningCellForeground': p.add,

    'symbolIcon.classForeground': p.type,
    'symbolIcon.interfaceForeground': p.type,
    'symbolIcon.enumeratorForeground': p.type,
    'symbolIcon.structForeground': p.type,
    'symbolIcon.typeParameterForeground': p.type,
    'symbolIcon.functionForeground': p.fn,
    'symbolIcon.methodForeground': p.fn,
    'symbolIcon.constructorForeground': p.fn,
    'symbolIcon.keywordForeground': p.kw,
    'symbolIcon.stringForeground': p.str,
    'symbolIcon.numberForeground': p.num,
    'symbolIcon.booleanForeground': p.num,
    'symbolIcon.constantForeground': p.num,
    'symbolIcon.enumeratorMemberForeground': p.num,
    'symbolIcon.eventForeground': p.num,
    'symbolIcon.variableForeground': p.punct,
    'symbolIcon.propertyForeground': p.punct,
    'symbolIcon.fieldForeground': p.punct,
    'symbolIcon.moduleForeground': p.punct,
    'symbolIcon.namespaceForeground': p.punct,
  };
}

const rule = (name, scope, foreground, fontStyle) => ({ name, scope, settings: fontStyle === undefined ? { foreground } : { foreground, fontStyle } });

/** The syntax colours. scripts/tmtheme.mjs uses them as well. */
export function vscodeTokens(p) {
  const link = p.light ? p.fn : p.kw; // blue in both
  return [
    rule('Comments', ['comment', 'punctuation.definition.comment'], p.comment, 'italic'),
    rule('Variables, properties, modules', ['variable', 'variable.other', 'meta.attribute', 'entity.name.namespace', 'entity.name.module', 'support.variable', 'meta.object-literal.key'], p.fg, ''),
    rule('Parameters, self and this', ['variable.parameter', 'variable.language', 'meta.parameters variable.parameter'], p.fg, 'italic'),
    rule('Keywords', ['keyword', 'storage', 'storage.type', 'storage.modifier', 'keyword.control', 'keyword.operator.new', 'keyword.operator.expression', 'keyword.operator.logical.python', 'keyword.operator.wordlike', 'keyword.other'], p.kw, 'italic'),
    rule('Operators and punctuation', ['keyword.operator', 'punctuation', 'meta.brace', 'storage.type.function.arrow', 'keyword.operator.type.annotation', 'meta.embedded punctuation', 'punctuation.definition.template-expression'], p.punct, ''),
    rule('Word operators stay keywords', ['keyword.operator.new', 'keyword.operator.expression', 'keyword.operator.logical.python', 'keyword.operator.wordlike'], p.kw, 'italic'),
    rule('Functions', ['entity.name.function', 'support.function', 'meta.function-call.generic', 'meta.function-call entity.name.function', 'variable.function'], p.fn, ''),
    rule('Types and classes', ['entity.name.type', 'entity.name.class', 'entity.other.inherited-class', 'support.type', 'support.class', 'storage.type.primitive', 'storage.type.built-in', 'keyword.type', 'new.expr entity.name.function'], p.type, ''),
    rule('Strings', ['string', 'punctuation.definition.string', 'string punctuation.definition.string'], p.str, ''),
    rule('Docstrings', ['string.quoted.docstring', 'string.quoted.docstring punctuation.definition.string'], p.str, 'italic'),
    rule('Escapes and regular expressions', ['constant.character.escape', 'string.regexp', 'constant.other.placeholder', 'constant.character.format.placeholder'], p.type, ''),
    rule('Code inside strings', ['meta.template.expression', 'meta.fstring meta.embedded', 'meta.interpolation'], p.fg, ''),
    rule('Numbers and constants', ['constant.numeric', 'constant.language', 'support.constant', 'constant.other.caps', 'keyword.other.unit'], p.num, ''),
    rule('Decorators', ['meta.decorator', 'meta.decorator entity.name.function', 'entity.name.function.decorator', 'punctuation.definition.decorator', 'meta.function.decorator support.type', 'punctuation.decorator'], p.num, ''),
    rule('Tags', ['entity.name.tag', 'punctuation.definition.tag'], p.kw, ''),
    rule('Attributes', ['entity.other.attribute-name'], p.type, ''),
    rule('Property names in JSON, YAML and CSS', ['support.type.property-name', 'entity.name.tag.yaml', 'support.type.vendored.property-name'], p.kw, ''),
    rule('CSS selectors', ['entity.other.attribute-name.class.css', 'entity.other.attribute-name.id.css', 'entity.other.attribute-name.pseudo-class.css', 'entity.other.attribute-name.pseudo-element.css'], p.fn, ''),
    rule('CSS values', ['support.constant.property-value', 'support.constant.color', 'constant.other.color'], p.num, ''),
    rule('Markdown headings', ['markup.heading', 'markup.heading entity.name', 'punctuation.definition.heading'], p.title, 'bold'),
    rule('Markdown bold', ['markup.bold'], p.fg, 'bold'),
    rule('Markdown italic', ['markup.italic'], p.fg, 'italic'),
    rule('Markdown code', ['markup.inline.raw', 'markup.raw'], p.inline ?? p.title, ''),
    rule('Markdown code blocks', ['markup.fenced_code.block'], p.fg, ''),
    rule('Markdown links', ['string.other.link', 'meta.link'], link, ''),
    rule('Markdown link addresses', ['markup.underline.link'], p.str, ''),
    rule('Markdown lists and quotes', ['punctuation.definition.list.begin.markdown', 'beginning.punctuation.definition.list.markdown'], p.num, ''),
    rule('Markdown quotes', ['markup.quote'], p.comment, 'italic'),
    rule('Diff: added', ['markup.inserted', 'punctuation.definition.inserted'], p.add, ''),
    rule('Diff: removed', ['markup.deleted', 'punctuation.definition.deleted'], p.err, ''),
    rule('Diff: changed', ['markup.changed', 'meta.diff.range', 'meta.diff.header'], p.mod, ''),
    rule('Invalid', ['invalid', 'invalid.illegal'], p.err, ''),
  ];
}

/**
 * Names that only the grammars of VS Code use. Some of them call a type, an annotation or a part of a
 * number or string `storage`, which would make it look like a keyword.
 */
function editorTokens(p) {
  const java = ['storage.type.java', 'storage.type.generic.java', 'storage.type.object.array.java', 'storage.type.token.java'];
  const go = ['numeric', 'byte', 'boolean', 'string', 'uintptr', 'error', 'rune'].map((kind) => `storage.type.${kind}.go`);
  const groovy = ['parameters', 'generic', 'object.array', 'primitive.array', 'primitive'].map((kind) => `storage.type.${kind}.groovy`);
  return [
    rule('Types that a grammar calls storage', [...java, ...go, ...groovy, 'keyword.other.type.php'], p.type, ''),
    rule('Packages and namespaces', ['entity.name.type.namespace', 'entity.name.type.package', 'storage.modifier.package', 'storage.modifier.import'], p.fg, ''),
    rule('The keyword type in Go', ['keyword.type.go'], p.kw, 'italic'),
    rule('The at sign of rules in CSS', ['punctuation.definition.keyword'], p.kw, 'italic'),
    rule('Pointers and references in C++', ['storage.modifier.pointer', 'storage.modifier.reference'], p.punct, ''),
    rule('Annotations and decorators with arguments', ['storage.type.annotation', 'punctuation.definition.annotation', 'meta.decorator meta.function-call entity.name.function'], p.num, ''),
    rule('Prefixes of numbers, enum members', ['storage.type.number', 'storage.type.imaginary', 'variable.other.enummember'], p.num, ''),
    rule('Prefixes of strings', ['storage.type.string'], p.str, ''),
    rule('Format codes in strings', ['storage.type.format'], p.type, ''),
    rule('Quotes, anchors and flags of regular expressions', ['string.regexp punctuation.definition.string', 'keyword.control.anchor.regexp', 'string.regexp keyword.other'], p.type, ''),
  ];
}

function vscodeSemantic(p) {
  return {
    variable: p.fg,
    'variable.readonly:python': p.num, // names in capitals. In TypeScript the same modifier means every const.
    property: p.fg,
    namespace: p.fg,
    module: p.fg,
    parameter: { foreground: p.fg, italic: true },
    selfParameter: { foreground: p.fg, italic: true },
    clsParameter: { foreground: p.fg, italic: true },
    function: p.fn,
    method: p.fn,
    macro: p.fn,
    class: p.type,
    type: p.type,
    interface: p.type,
    struct: p.type,
    enum: p.type,
    typeParameter: p.type,
    enumMember: p.num,
    decorator: p.num,
    number: p.num,
    builtinConstant: p.num,
    string: p.str,
    keyword: { foreground: p.kw, italic: true },
    comment: { foreground: p.comment, italic: true },
  };
}

export function build() {
  for (const t of THEMES) {
    write(`vscode/themes/${t.id}-color-theme.json`, {
      $schema: 'vscode://schemas/color-theme',
      name: t.name,
      type: t.appearance,
      semanticHighlighting: true,
      colors: vscodeColors(t),
      tokenColors: [...vscodeTokens(t.p), ...editorTokens(t.p)],
      semanticTokenColors: vscodeSemantic(t.p),
    });
  }

  write('vscode/package.json', {
    name: 'phiolet',
    displayName: 'Phiolet',
    description: PROJECT.description,
    version: PROJECT.version,
    publisher: PROJECT.author,
    license: 'MIT',
    homepage: `${PROJECT.url}#readme`,
    repository: { type: 'git', url: PROJECT.url },
    bugs: { url: `${PROJECT.url}/issues` },
    icon: 'icon.png',
    galleryBanner: { color: theme('phiolet-deep').p.bg, theme: 'dark' }, // the background of the icon
    // 1.111 is the first version that reads editorBracketMatch.foreground, which gives the matching
    // brackets of the light themes dark text. The search matches need 1.90.
    engines: { vscode: '^1.111.0' },
    categories: ['Themes'],
    keywords: ['theme', 'color theme', 'dark theme', 'light theme', 'high contrast', 'purple', 'violet', 'lilac', 'indigo', 'blue', 'italic'],
    files: ['themes', 'icon.png', 'README.md', 'CHANGELOG.md', 'LICENSE'],
    contributes: {
      themes: THEMES.map((t) => ({ id: t.name, label: t.name, uiTheme: t.appearance === 'light' ? 'vs' : 'vs-dark', path: `./themes/${t.id}-color-theme.json` })),
    },
  });
}
