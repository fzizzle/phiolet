// Generates the Claude Code plugin: claude-code/ and the marketplace file .claude-plugin/marketplace.json.
//
// Claude Code never paints the terminal background, so the five dark levels would look the same and the
// plugin has one dark theme. Both light themes are in it, because their pages differ so much that pale
// backgrounds made for Day disappear on Haze. Backgrounds of messages and diffs are mixed from the page.

import { DARK, PROJECT, THEMES, write } from './common.mjs';
import { renderIcon } from './chromium.mjs';
import { mix, oklch } from './palette.mjs';
import { washes } from './vscode.mjs';

const DESCRIPTION = 'Phiolet colour themes for Claude Code: blues and purples, one dark and two light.';

/** The brighter partner of a colour in the spinner's moving gradient. On a light page it is the darker one, so it stays readable. */
const shimmer = (p, c) => (p.light ? mix(c, p.fg, 0.4) : mix(c, p.fg, 0.55));

// The hues of the status colours in palette.mjs. Mixing the status colours into the violet background
// would turn the red into pink, so the dark diff backgrounds are made from the hue itself. The light ones
// are those of the editors.
const RED = 25;
const GREEN = 148;

/** All 72 colour tokens that the theme editor of Claude Code 2.1.353 lists. */
function overrides(t) {
  const { p, ink } = t, light = Boolean(p.light);
  const link = light ? p.fn : p.kw;          // blue in both
  const purple = p.kwSmall ?? p.accent;      // purple in both. In light one step deeper than the cursor, for thin text
  const permission = light ? purple : p.str; // questions, and code inside a reply
  const quiet = mix(p.focus, p.bg, light ? 0.18 : 0.3); // the long lines around the input box
  const { added, removed, match } = washes(t);
  const line = ({ line: pale, word }) => mix(pale, word, 0.15); // the changed lines of the editors, a little stronger
  const diff = (hue, L, C, day) => (light ? day : oklch(L, C, hue));

  return {
    // text and accents
    claude: purple,
    claudeShimmer: shimmer(p, purple),
    text: p.fg,
    inverseText: p.onDark ?? p.bg,
    inactive: p.muted,
    inactiveShimmer: shimmer(p, p.muted),
    subtle: p.lineNo ?? p.dim,
    // The picked line of a menu, which has no background. Blue in dark. In light a purple deeper than the gray of the other lines
    suggestion: light ? oklch(0.45 - ink, 0.2, 288) : link,
    permission,
    permissionShimmer: shimmer(p, permission),
    remember: p.type,
    background: p.type,
    skill: purple,
    professionalBlue: link,
    chromeYellow: p.num,
    claudeBlue_FOR_SYSTEM_SPINNER: p.str,
    claudeBlueShimmer_FOR_SYSTEM_SPINNER: shimmer(p, p.str),
    clawd_body: p.accent,
    clawd_background: p.bg,

    // status
    success: p.add,
    error: p.err,
    warning: p.warn,
    warningShimmer: shimmer(p, p.warn),
    merged: purple,

    // the input box and its modes
    promptBorder: quiet,
    promptBorderShimmer: shimmer(p, quiet),
    planMode: link,
    autoAccept: purple,
    autoAcceptShimmer: shimmer(p, purple),
    bashBorder: p.num,
    ide: link,
    fastMode: p.type,
    fastModeShimmer: shimmer(p, p.type),
    effortUltra: purple,

    // diffs: backgrounds under text that Claude Code colours itself, so they stay close to the page
    diffAdded: diff(GREEN, 0.31, 0.045, line(added)),
    diffRemoved: diff(RED, 0.31, 0.045, line(removed)),
    diffAddedDimmed: diff(GREEN, 0.27, 0.025, mix(p.bg, line(added), 0.7)),
    diffRemovedDimmed: diff(RED, 0.27, 0.025, mix(p.bg, line(removed), 0.7)),
    diffAddedWord: diff(GREEN, 0.42, 0.075, added.word),
    diffRemovedWord: diff(RED, 0.42, 0.09, removed.word),

    // backgrounds
    userMessageBackground: p.wordStrong ?? p.active,
    userMessageBackgroundHover: p.selSoft ?? p.border,
    bashMessageBackgroundColor: light ? p.hi : mix(p.bg, p.num, 0.12),
    memoryBackgroundColor: light ? match.line : mix(p.bg, p.type, 0.12),
    selectionBg: light ? mix(p.selSoft, p.badge, 0.5) : p.sel, // has to show on your own messages too
    composerSidebarBackground: p.side,

    // usage meter and speaker labels
    rate_limit_fill: p.accent,
    rate_limit_empty: p.selSoft ?? p.border,
    briefLabelYou: link,
    briefLabelClaude: purple,

    // subagents: eight colours that can be told apart without red, amber, pink or the status green. In light they
    // differ in depth as well as in hue: red is a deep violet, orange a dusty lilac, yellow a fresh moss green and
    // green a deep jade
    red_FOR_SUBAGENTS_ONLY: light ? oklch(0.39 - ink, 0.17, 302) : p.focus,
    orange_FOR_SUBAGENTS_ONLY: light ? oklch(0.54 - ink, 0.09, 292) : p.muted,
    yellow_FOR_SUBAGENTS_ONLY: light ? oklch(0.52 - ink, 0.12, 126) : mix(p.num, p.bg, 0.35),
    green_FOR_SUBAGENTS_ONLY: light ? oklch(0.41 - ink, 0.085, 172) : p.num,
    cyan_FOR_SUBAGENTS_ONLY: light ? oklch(0.51 - ink, 0.087, 203) : p.type,
    blue_FOR_SUBAGENTS_ONLY: link,
    purple_FOR_SUBAGENTS_ONLY: purple,
    pink_FOR_SUBAGENTS_ONLY: p.str,

    // the rainbow follows the P of the logo: green, cyan, blue, indigo, violet
    ...Object.fromEntries(Object.entries({
      red: p.num,
      orange: mix(p.num, p.type, 0.5),
      yellow: p.type,
      green: mix(p.type, link, 0.5),
      blue: link,
      indigo: p.str,
      violet: purple,
    }).flatMap(([name, c]) => [[`rainbow_${name}`, c], [`rainbow_${name}_shimmer`, shimmer(p, c)]])),
  };
}

const themeFile = (t) => ({ name: t.name, base: t.appearance, overrides: overrides(t) });

export function build() {
  for (const t of [DARK, ...THEMES.filter(({ p }) => p.light)]) write(`claude-code/themes/${t.id}.json`, themeFile(t));

  write('claude-code/.claude-plugin/plugin.json', {
    name: 'phiolet',
    displayName: PROJECT.name,
    version: PROJECT.version,
    description: DESCRIPTION,
    author: { name: PROJECT.author },
    homepage: PROJECT.url,
    repository: PROJECT.url,
    license: 'MIT',
    keywords: ['theme', 'dark', 'light', 'purple', 'blue'],
  });
  renderIcon('assets/logo/logo.svg', 'claude-code/.claude-plugin/icon.png', 512);
  write('.claude-plugin/marketplace.json', {
    name: PROJECT.author,
    description: 'Phiolet colour themes.',
    owner: { name: PROJECT.author },
    plugins: [{ name: 'phiolet', source: './claude-code', description: DESCRIPTION }],
  });
}
