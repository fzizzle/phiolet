// Renders the preview screenshots from the generated VS Code theme files.
// The code is highlighted by Shiki with the real theme, inside a drawn editor window.
// Needs `npm install` and a Chromium binary (set CHROMIUM to its path if it is not `chromium`).
// Run: node scripts/preview.mjs

import { createHighlighter } from 'shiki';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { VARIANTS, DAY_VARIANTS } from './palette.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TMP = join(ROOT, '.preview');
const CHROMIUM = process.env.CHROMIUM || 'chromium';
const WIDTH = 1200, HEIGHT = 760, DIAL = 76, SCALE = 2;

const SAMPLES = {
  python: {
    file: 'bar.py', label: 'Python', position: 'Ln 13, Col 28',
    code: `from dataclasses import dataclass
import numpy as np

# Stiffness of a 2-node bar element. E in Pa, A in m², L in m.
@dataclass(frozen=True)
class Bar:
    E: float = 210e9
    A: float = 4.0e-4
    L: float = 1.5

    def stiffness(self) -> np.ndarray:
        """Return the 2×2 local stiffness matrix."""
        k = self.E * self.A / self.L
        return k * np.array([[1, -1], [-1, 1]])


def assemble(bars: list[Bar], n_nodes: int) -> np.ndarray:
    K = np.zeros((n_nodes, n_nodes))
    for i, bar in enumerate(bars):
        K[i:i + 2, i:i + 2] += bar.stiffness()
    if not np.allclose(K, K.T):
        raise ValueError(f"K is not symmetric for {len(bars)} bars")
    return K_global`,
    current: 13, select: 'self.E * self.A', find: 'stiffness',
    error: { line: 23, text: 'K_global', message: '"K_global" is not defined' },
    git: { 4: 'a', 7: 'm', 8: 'm', 21: 'a', 22: 'a', 23: 'a' },
  },
  typescript: {
    file: 'mesh.ts', label: 'TypeScript', position: 'Ln 8, Col 55',
    code: `import { Mesh, Node } from "./mesh";

type Load = { node: number; fx: number; fy?: number };

/** Solve K·u = f for the free nodes. */
// TODO: cache the factorisation between load cases
export async function solve(mesh: Mesh, loads: Load[]): Promise<Float64Array> {
  const free = mesh.nodes.filter((n: Node) => !n.fixed);
  const rhs = new Float64Array(free.length * 2);

  for (const { node, fx, fy = 0 } of loads) {
    rhs[node * 2] += fx;
    rhs[node * 2 + 1] += fy;
  }

  const res = await fetch(\`/api/solve?dof=\${rhs.length}\`, { method: "POST", body: rhs });
  if (!res.ok) throw new Error(\`solver failed: \${res.status}\`);
  return new Float64Array(await res.arrayBuffer());
}

export const TOLERANCE = 1e-9;
export const solver: string | null = null;`,
    current: 8, select: '!n.fixed', find: 'Float64Array', error: null,
    git: { 3: 'a', 5: 'a', 6: 'a', 16: 'm', 17: 'm' },
  },
};

const TREE = [
  ['dir', '▾ src'], ['f', 'bar.py', 'M', 'python'], ['f', 'mesh.ts', 'A', 'typescript'], ['f', 'solver.py'],
  ['dir', '▾ tests'], ['f', 'test_bar.py'], ['f', 'test_mesh.py'],
  ['dir', '▸ docs'], ['', 'notes.md', 'U'], ['', 'pyproject.toml'], ['', 'README.md'],
];

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** One line of highlighted tokens as HTML, with marked column ranges and an optional caret. */
function renderLine(tokens, ranges, caret) {
  const cuts = new Set(ranges.flatMap((r) => [r.start, r.end]));
  if (caret !== null) cuts.add(caret);
  let col = 0, html = '', open = null;
  const close = () => { if (open) { html += '</span>'; open = null; } };
  for (const token of tokens) {
    const style = `color:${token.color}` + (token.fontStyle & 1 ? ';font-style:italic' : '') + (token.fontStyle & 2 ? ';font-weight:700' : '');
    let from = 0;
    for (let i = 1; i <= token.content.length; i++) {
      if (i < token.content.length && !cuts.has(col + i)) continue;
      const at = col + from;
      const range = ranges.find((r) => at >= r.start && at < r.end) || null;
      if (range !== open) { close(); if (caret === at) html += '<span class="caret"></span>'; if (range) { html += `<span class="${range.cls}">`; open = range; } }
      else if (caret === at) html += '<span class="caret"></span>';
      html += `<span style="${style}">${esc(token.content.slice(from, i))}</span>`;
      from = i;
    }
    col += token.content.length;
  }
  close();
  if (caret === col) html += '<span class="caret"></span>';
  return html;
}

function editorHtml(highlighter, theme, sample, lang) {
  const lines = sample.code.split('\n');
  const { tokens } = highlighter.codeToTokens(sample.code, { lang, theme: theme.name });
  return tokens.map((lineTokens, i) => {
    const n = i + 1, text = lines[i], ranges = [];
    let caret = null;
    if (n === sample.current) {
      const start = text.indexOf(sample.select);
      ranges.push({ start, end: start + sample.select.length, cls: 'sel' });
      caret = start + sample.select.length;
    }
    for (let at = text.indexOf(sample.find); at >= 0 && n !== sample.current; at = text.indexOf(sample.find, at + 1)) {
      ranges.push({ start: at, end: at + sample.find.length, cls: 'find' });
    }
    let diag = '';
    if (sample.error && sample.error.line === n) {
      const start = text.indexOf(sample.error.text);
      ranges.push({ start, end: start + sample.error.text.length, cls: 'err' });
      diag = `<span class="diag">● ${esc(sample.error.message)}</span>`;
    }
    return `<div class="ln${n === sample.current ? ' cur' : ''}"><span class="gm ${sample.git[n] || ''}"></span><span class="no">${n}</span><span class="cd">${renderLine(lineTokens, ranges, caret)}${diag}</span></div>`;
  }).join('');
}

function page(highlighter, variant, lang, withDial) {
  const theme = JSON.parse(readFileSync(join(ROOT, `vscode/themes/${variant.id}-color-theme.json`), 'utf8'));
  const c = theme.colors, sample = SAMPLES[lang];
  const git = { M: c['gitDecoration.modifiedResourceForeground'], A: c['gitDecoration.addedResourceForeground'], U: c['gitDecoration.untrackedResourceForeground'] };
  const tree = TREE.map(([kind, name, mark, forLang]) =>
    `<div class="row ${kind}${forLang === lang ? ' on' : ''}">${name}${mark ? `<b style="color:${git[mark]}">${mark}</b>` : ''}</div>`).join('');
  const tabs = Object.entries(SAMPLES).map(([key, s]) =>
    `<div class="tab${key === lang ? ' on' : ''}">${s.file}${key === 'python' ? '<span class="dot">●</span>' : ''}</div>`).join('');
  const ansi = (name, text) => `<span style="color:${c['terminal.ansi' + name]}">${text}</span>`;
  const terminal = [
    `${ansi('Blue', '~/fem')} ${ansi('Magenta', '❯')} pytest -q`,
    `${ansi('Red', 'FAILED')} tests/test_bar.py::${ansi('Blue', 'test_assemble')} - NameError: name 'K_global' is not defined`,
    `${ansi('Red', '1 failed')}, ${ansi('Green', '7 passed')}, ${ansi('Yellow', '1 warning')} ${ansi('BrightBlack', 'in 0.42s')}`,
  ].join('\n');
  const dial = !withDial ? '' : `<div class="dial">${VARIANTS.map((v) => {
    const other = JSON.parse(readFileSync(join(ROOT, `vscode/themes/${v.id}-color-theme.json`), 'utf8')).colors;
    return `<div class="stop${v.id === variant.id ? ' on' : ''}" style="background:${other['editor.background']}"><span class="nm">${v.short}</span><span class="hex">${other['editor.background']}</span></div>`;
  }).join('')}</div>`;

  return `<!doctype html><html><head><meta charset="utf-8"><style>
* { box-sizing: border-box; }
html, body { margin: 0; }
body { width: ${WIDTH}px; background: ${c['sideBar.background']}; color: ${c.foreground}; font: 14px/1.4 "Adwaita Sans", Inter, "Noto Sans", sans-serif; -webkit-font-smoothing: antialiased; overflow: hidden; }
.win { display: grid; grid-template-columns: 216px minmax(0, 1fr); grid-template-rows: minmax(0, 1fr) 26px; height: ${HEIGHT}px; }
.side { background: ${c['sideBar.background']}; border-right: 1px solid ${c['sideBar.border']}; padding: 12px 0; color: ${c['sideBar.foreground']}; }
.side .hd { font-size: 11.5px; letter-spacing: .06em; padding: 0 16px 10px; color: ${c['sideBarTitle.foreground']}; }
.side .row { display: flex; padding: 3px 16px; white-space: nowrap; }
.side .row.dir { color: ${c.foreground}; }
.side .row.f { padding-left: 34px; }
.side .row.on { background: ${c['list.activeSelectionBackground']}; color: ${c['list.activeSelectionForeground']}; }
.side .row b { margin-left: auto; font-weight: 500; }
.main { display: grid; grid-template-rows: 38px minmax(0, 1fr) 112px; min-width: 0; }
.tabs { display: flex; background: ${c['editorGroupHeader.tabsBackground']}; border-bottom: 1px solid ${c['editorGroupHeader.tabsBorder']}; }
.tab { padding: 0 18px; line-height: 35px; color: ${c['tab.inactiveForeground']}; border-right: 1px solid ${c['tab.border']}; border-top: 2px solid transparent; }
.tab.on { background: ${c['tab.activeBackground']}; color: ${c['tab.activeForeground']}; border-top-color: ${c['tab.activeBorderTop']}; height: 38px; }
.tab .dot { color: ${c['gitDecoration.modifiedResourceForeground']}; margin-left: 8px; }
.editor { background: ${c['editor.background']}; padding: 12px 0; font: 16px/24px "Dank Mono", "JetBrains Mono", monospace; overflow: hidden; }
.ln { display: grid; grid-template-columns: 4px 56px max-content; white-space: pre; }
.gm.a { background: ${c['editorGutter.addedBackground']}; } .gm.m { background: ${c['editorGutter.modifiedBackground']}; }
.no { color: ${c['editorLineNumber.foreground']}; text-align: right; padding-right: 18px; }
.ln.cur { background: ${c['editor.lineHighlightBackground']}; }
.ln.cur .no { color: ${c['editorLineNumber.activeForeground']}; }
.sel { background: ${c['editor.selectionBackground']}; border-radius: 2px; }
.find { background: ${c['editor.findMatchHighlightBackground']}; box-shadow: 0 0 0 1px ${c['editor.findMatchBorder']}; border-radius: 2px; }
${c['editor.findMatchHighlightForeground'] ? `.find span { color: ${c['editor.findMatchHighlightForeground']} !important; }` : ''}
.err { text-decoration: underline wavy ${c['editorError.foreground']}; text-decoration-thickness: 1.5px; text-underline-offset: 4px; }
.diag { color: ${c['editorError.foreground']}; font-style: italic; margin-left: 2.5em; }
.caret { display: inline-block; width: 0; height: 0; position: relative; }
.caret::after { content: ''; position: absolute; left: -1px; bottom: -4px; width: 2px; height: 21px; background: ${c['editorCursor.foreground']}; }
.panel { background: ${c['panel.background']}; border-top: 1px solid ${c['panel.border']}; }
.panel .ph { display: flex; gap: 22px; padding: 0 18px; height: 30px; font-size: 11.5px; letter-spacing: .06em; color: ${c['panelTitle.inactiveForeground']}; }
.panel .ph span { display: flex; align-items: center; }
.panel .ph .on { color: ${c['panelTitle.activeForeground']}; box-shadow: inset 0 -1px 0 ${c['panelTitle.activeBorder']}; }
.term { padding: 6px 18px 0; font: 14.5px/22px "Dank Mono", "JetBrains Mono", monospace; white-space: pre; color: ${c['terminal.foreground']}; background: ${c['terminal.background']}; }
.sbar { grid-column: 1 / -1; display: flex; gap: 18px; align-items: center; padding: 0 14px; background: ${c['statusBar.background']}; border-top: 1px solid ${c['statusBar.border']}; color: ${c['statusBar.foreground']}; font-size: 12.5px; white-space: nowrap; }
.sbar .sp { margin-left: auto; }
.dial { display: grid; grid-template-columns: repeat(5, 1fr); height: ${DIAL}px; border-top: 1px solid ${c['panel.border']}; background: ${c['sideBar.background']}; }
.dial .stop { display: flex; flex-direction: column; justify-content: center; padding: 0 26px; border-top: 2px solid transparent; color: ${c['tab.inactiveForeground']}; }
.dial .stop.on { border-top-color: ${c['tab.activeBorderTop']}; color: ${c.foreground}; }
.dial .nm { font-size: 15px; font-weight: 600; line-height: 1.3; }
.dial .hex { font: 12.5px/1.3 "Dank Mono", "JetBrains Mono", monospace; color: ${c['tab.inactiveForeground']}; }
</style></head><body>
<div class="win">
  <div class="side"><div class="hd">FEM</div>${tree}</div>
  <div class="main">
    <div class="tabs">${tabs}</div>
    <div class="editor">${editorHtml(highlighter, theme, sample, lang)}</div>
    <div class="panel"><div class="ph"><span class="on">TERMINAL</span><span>PROBLEMS 1</span><span>OUTPUT</span></div><div class="term">${terminal}</div></div>
  </div>
  <div class="sbar"><span>⎇ main*</span><span><span style="color:${c['statusBarItem.errorForeground']}">✕ 1</span>&nbsp;&nbsp;<span style="color:${c['statusBarItem.warningForeground']}">▲ 1</span></span><span class="sp">${sample.position}</span><span>${sample.label}</span><span>UTF-8</span></div>
</div>${dial}
</body></html>`;
}

function screenshot(html, name, out, height) {
  mkdirSync(TMP, { recursive: true });
  mkdirSync(dirname(out), { recursive: true });
  const file = join(TMP, name + '.html');
  writeFileSync(file, html);
  execFileSync(CHROMIUM, [
    '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
    `--force-device-scale-factor=${SCALE}`, `--window-size=${WIDTH},${height}`,
    `--screenshot=${out}`, pathToFileURL(file).href,
  ], { stdio: 'ignore' });
  console.log('rendered', out.slice(ROOT.length + 1));
}

/** A card per colour: a sample token in its colour and style, the role and the hex value. */
function palettePage(variant) {
  const theme = JSON.parse(readFileSync(join(ROOT, `vscode/themes/${variant.id}-color-theme.json`), 'utf8'));
  const c = theme.colors;
  const token = (name) => theme.tokenColors.find((r) => r.name === name).settings.foreground;
  const cards = [
    ['Plain text', c['editor.foreground'], 'k = E * A / L', false],
    ['Keywords', token('Keywords'), 'return', true],
    ['Functions', token('Functions'), 'assemble()', false],
    ['Strings', token('Strings'), '"symmetric"', false],
    ['Types', token('Types and classes'), 'ndarray', false],
    ['Numbers, constants, decorators', token('Numbers and constants'), '210e9', false],
    ['Comments', token('Comments'), '# bar element', true],
    ['Punctuation', token('Operators and punctuation'), '( [ { } ] )', false],
    ['Line numbers', c['editorLineNumber.foreground'], '12  13  14', false],
    ['Errors', c['editorError.foreground'], 'NameError', false],
    ['Warnings', c['editorWarning.foreground'], '1 warning', false],
    ['Added lines', c['editorGutter.addedBackground'], '7 passed', false],
  ];
  return `<!doctype html><html><head><meta charset="utf-8"><style>
* { box-sizing: border-box; }
html, body { margin: 0; }
body { width: ${WIDTH}px; background: ${c['editor.background']}; font: 14px/1.4 "Adwaita Sans", Inter, "Noto Sans", sans-serif; -webkit-font-smoothing: antialiased; overflow: hidden; }
.grid { display: grid; grid-template-columns: repeat(4, 1fr); height: 360px; }
.card { display: flex; flex-direction: column; justify-content: center; padding: 0 30px; border-right: 1px solid ${c['panel.border']}; border-bottom: 1px solid ${c['panel.border']}; }
.card:nth-child(4n) { border-right: 0; }
.card:nth-last-child(-n + 4) { border-bottom: 0; }
.sample { font: 23px/1.3 "Dank Mono", "JetBrains Mono", monospace; white-space: pre; }
.role { margin-top: 9px; color: ${c['sideBar.foreground']}; }
.hex { font: 12.5px/1.4 "Dank Mono", "JetBrains Mono", monospace; color: ${c['sideBar.foreground']}; }
</style></head><body><div class="grid">${cards.map(([role, colour, sample, italic]) =>
    `<div class="card"><span class="sample" style="color:${colour}${italic ? ';font-style:italic' : ''}">${esc(sample)}</span><span class="role">${role}</span><span class="hex">${colour}</span></div>`).join('')}</div></body></html>`;
}

const themes = [...VARIANTS, ...DAY_VARIANTS].map((v) => JSON.parse(readFileSync(join(ROOT, `vscode/themes/${v.id}-color-theme.json`), 'utf8')));
const highlighter = await createHighlighter({ themes, langs: Object.keys(SAMPLES) });

for (const v of VARIANTS) {
  // one screenshot per darkness level, for the README
  screenshot(page(highlighter, v, 'python', false), v.id, join(ROOT, 'assets', `${v.id}.png`), HEIGHT);
  // the same with the darkness strip below it: source frames for scripts/showcase.py
  screenshot(page(highlighter, v, 'python', true), `${v.id}-dial`, join(TMP, 'frames', `${v.id}.png`), HEIGHT + DIAL);
}
const between = VARIANTS.find((v) => v.id === 'phiolet-between');
screenshot(page(highlighter, between, 'typescript', false), 'typescript', join(ROOT, 'assets', 'phiolet-between-typescript.png'), HEIGHT);
screenshot(palettePage(between), 'palette', join(ROOT, 'assets', 'palette.png'), 360);

// the light themes: Python for each, and TypeScript and the colour cards for Phiolet Day
for (const v of DAY_VARIANTS) screenshot(page(highlighter, v, 'python', false), v.id, join(ROOT, 'assets', `${v.id}.png`), HEIGHT);
screenshot(page(highlighter, DAY_VARIANTS[0], 'typescript', false), 'day-typescript', join(ROOT, 'assets', 'phiolet-day-typescript.png'), HEIGHT);
screenshot(palettePage(DAY_VARIANTS[0]), 'day-palette', join(ROOT, 'assets', 'palette-day.png'), 360);
