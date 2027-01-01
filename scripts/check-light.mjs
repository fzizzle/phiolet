// Run after node scripts/build.mjs. These are reference colours, not another call to the generator.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, theme } from './common.mjs';
import { contrast, mix } from './palette.mjs';

const read = (file) => readFileSync(join(ROOT, file), 'utf8');
const zed = JSON.parse(read('themes/phiolet.json')).themes;
const site = read('website/index.html');
const obsidian = read('obsidian/Phiolet/theme.css');
const roles = 'fg punct comment kw fn str type num lineNo bg side line border selCode accent focus err warn'.split(' ');
const expected = {
  'phiolet-day': '#141423 #3d3a51 #5d5a73 #6046be #065ca2 #3b30b6 #076569 #3c5e23 #626079 #f0f1f9 #eaebf7 #fafafe #c5c2e5 #dedaff #7058d2 #7058d2 #b32707 #7c5006',
  'phiolet-day-haze': '#141423 #3d3a51 #5d5a73 #5b3fb7 #045a9c #362bb1 #076065 #395b20 #5d5a73 #e7e7f5 #e0e1f1 #f1f1fe #bab9dd #d8d3fe #684fc8 #684fc8 #b32707 #754c05',
};
const over = (base, tint) => mix(base, tint, parseInt(tint.slice(7), 16) / 255);
for (const [id, row] of Object.entries(expected)) {
  const { p, name } = theme(id);
  const check = (ink, paper, min = 4.5) => {
    const ratio = contrast(ink, paper);
    assert(ratio >= min, `${name}: ${ink} on ${paper} is ${ratio}, below ${min}`);
  };
  assert.equal(roles.map((role) => p[role]).join(' '), row, name);
  assert(site.includes(`'${name}','light','${row}'`), `${name}: website`);
  assert.deepEqual([p.hover, p.active, p.selSoft, p.selIdle, p.fieldEdge, p.info, p.label, p.add], id === 'phiolet-day'
    ? ['#e6e6f6', '#e0e0f7', '#dad9f7', '#dddcf4', '#8885a0', '#065ca2', '#4f4c65', '#016c3e']
    : ['#dcdcee', '#d9d8ee', '#d6d6f3', '#d6d5f8', '#85829d', '#065a9d', '#4a475f', '#00663a']);
  assert.equal(p.selVeil, '#6b5abe20');
  assert.equal(p.selPale, over(p.bg, p.selVeil));
  assert.equal(p.findUnder, '#6746d5');
  assert.equal(mix(p.findUnder, p.selLift, 16 / 255), p.findViolet);
  const { colors: vs, tokenColors } = JSON.parse(read(`vscode/themes/${id}-color-theme.json`));
  assert.equal(tokenColors.find((t) => t.name === 'Keywords').settings.foreground, p.kw);
  const z = zed.find((t) => t.name === name).style;
  assert.deepEqual([z['editor.background'], z.syntax.keyword.color, z.syntax.link_text.color, z.players[0].selection], [p.bg, p.kw, p.fn, p.selVeil]);
  assert.deepEqual([vs['editor.selectionBackground'], vs['textLink.foreground'], vs['button.background']], [p.selCode, p.fn, p.accent]);
  assert.equal(z['search.active_match_background'], p.findUnder);
  const paper = [p.bg, p.side, p.line, p.pop, p.hover, p.active, p.selSoft, p.selPale, p.selCode, p.selIdle,
    p.word, p.wordStrong, over(p.bg, z['editor.document_highlight.bracket_background']),
    over(p.line, p.selVeil), over(p.bg, vs['editor.findMatchHighlightBackground'])];
  for (const bg of paper) {
    for (const key of [...roles.slice(0, 8), 'label', 'info', 'err', 'warn', 'add', 'ignored']) check(p[key], bg);
    check(p.focus, bg, 3);
  }
  for (const bg of [p.bg, p.pop]) check(p.fieldEdge, bg, 3);
  for (const bg of [p.bg, p.side, p.line]) {
    for (const mark of [p.box, p.warnMark]) check(mark, bg, 3);
    check(p.lineNo, bg);
  }
  for (const bg of [p.button, p.buttonHover, p.find, p.findCur, p.findViolet]) check(p.onDark, bg);
  check(vs['editor.findMatchForeground'], vs['editor.findMatchBackground']);
  check(vs['editor.findMatchBorder'], vs['editor.findMatchBackground'], 3);
  for (const key of ['terminal.findMatch', 'terminal.findMatchHighlight']) {
    const bg = over(vs['terminal.background'], vs[key + 'Background']);
    check(vs[key + 'Border'], bg, 3);
    for (const k of Object.keys(vs).filter((k) => k.startsWith('terminal.ansi'))) check(vs[k], bg);
  }
  console.log(`${name}: palette, website, editor and terminal colours pass`);
}
const snippet = read('obsidian/snippets/phiolet-day-haze.css').split('.theme-light.theme-light {')[1].split('}')[0];
assert.equal(snippet, obsidian.split('.theme-light.phiolet-light-haze {')[1].split('}')[0], 'Obsidian Haze snippet');
console.log('Limits: Zed recolours search results itself. Terminal selections may keep low-contrast ANSI colours. Pale fills are not 3:1 outlines.');
