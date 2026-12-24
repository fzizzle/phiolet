// Generates .tmTheme files from the VS Code token colours: all seven for bat (extras/bat) and one
// dark and both light ones for Codex (extras/codex). Both read them with the same library, but with the
// Sublime Text syntaxes, whose scope names differ from VS Code's here and there.

import { DARK, PROJECT, THEMES, write } from './common.mjs';
import { mix, oklch } from './palette.mjs';
import { terminal } from './kitty.mjs';
import { vscodeTokens, washes } from './vscode.mjs';

const rule = (name, scope, settings) => ({ name, scope, settings });

/** What the Sublime Text syntaxes name differently. */
function sublimeTokens(p) {
  const t = terminal(p);
  return [
    rule('Python docstrings', ['comment.block.documentation.python', 'comment.block.documentation.python punctuation.definition.comment'], { foreground: p.str, fontStyle: 'italic' }),
    rule('Word operators', [
      'keyword.operator.word', 'keyword.operator.module.js', 'keyword.operator.js', 'keyword.operator.logical.sql', 'keyword.operator.assignment.alias.sql',
      'keyword.operator.logical.lua', 'keyword.operator.reflection.cs', 'keyword.operator.type.php', 'keyword.operator.dockerfile',
    ], { foreground: p.kw, fontStyle: 'italic' }),
    rule('Annotations', ['variable.annotation', 'punctuation.definition.annotation', 'meta.annotation variable.annotation', 'variable.annotation support.function'], { foreground: p.num, fontStyle: '' }),
    rule('Decorator calls', ['meta.decorator meta.function-call entity.name.function'], { foreground: p.num, fontStyle: '' }),
    rule('Types', ['entity.name.struct', 'entity.name.enum', 'entity.name.union', 'entity.name.trait', 'entity.name.impl', 'entity.name.interface', 'storage.type.go', 'storage.modifier.lifetime'], { foreground: p.type, fontStyle: '' }),
    // Built-in types like int. C has the same name for struct and typedef, so those turn cyan too.
    // Rust has the same name for let, so there only the places that always hold a type are listed.
    rule('Built-in types', [
      'storage.type.c', 'storage.type.cs', 'storage.type.php', 'storage.type.void.java',
      ...['meta.function.parameters', 'meta.function.return-type', 'meta.generic', 'meta.struct', 'meta.enum'].map((place) => `${place}.rust storage.type.rust`),
    ], { foreground: p.type, fontStyle: '' }),
    rule('Numbers in one colour', ['constant.numeric punctuation', 'constant.numeric storage.type', 'constant.other.timestamp', 'constant.other.datetime'], { foreground: p.num, fontStyle: '' }),
    rule('Macros and pseudo-classes', ['support.macro', 'entity.other.pseudo-class', 'entity.other.pseudo-element'], { foreground: p.fn, fontStyle: '' }),
    rule('Constants', ['constant.other.rust', 'entity.name.constant'], { foreground: p.num, fontStyle: '' }),
    rule('Options in shell commands, entities in HTML', ['variable.parameter.option', 'constant.character.entity'], { foreground: p.type, fontStyle: '' }),
    rule('Keys in JSON and INI', ['meta.mapping.key.json string', 'meta.mapping.key.json string punctuation.definition.string', 'keyword.name.ini'], { foreground: p.kw, fontStyle: '' }),
    rule('Keys in JavaScript and Lua, packages in Java', ['constant.other.object.key.js string.unquoted', 'string.unquoted.key.lua', 'support.type.package'], { foreground: p.fg, fontStyle: '' }),
    rule('Template strings in JavaScript', ['keyword.other.template'], { foreground: p.str, fontStyle: '' }),
    rule('Brackets that some syntaxes call keywords', ['keyword.other.substitution', 'keyword.other.block', 'storage.modifier.array.java'], { foreground: p.punct, fontStyle: '' }),
    rule('Sections in TOML, INI and LaTeX', ['entity.name.table', 'entity.section.ini', 'entity.name.section.latex'], { foreground: p.title, fontStyle: 'bold' }),
    rule('Link text', ['meta.link.inline.description', 'meta.link.reference.description', 'meta.image.inline.description'], { foreground: t.blue, fontStyle: '' }),
    rule('Link titles', ['string.other.link.description.title'], { foreground: p.str, fontStyle: '' }),
    rule('Link addresses', ['markup.underline.link'], { foreground: p.light ? p.str : t.blue, fontStyle: 'underline' }),
    rule('List markers', ['punctuation.definition.list_item', 'markup.list.numbered.bullet'], { foreground: p.num, fontStyle: '' }),
    rule('Code blocks in Markdown', ['markup.raw.code-fence source'], { foreground: p.fg, fontStyle: '' }),
    rule('Invalid', ['invalid'], { foreground: p.err, fontStyle: 'underline' }),
  ];
}

/**
 * Only Codex reads these: its accent and the background of changed lines. The backgrounds are made
 * from the hue of the status colour, as in the Claude Code theme: a red mixed into violet turns pink.
 * Codex marks no words in a changed line, so in light the line is halfway to the word colour of the editors.
 */
const codexTokens = (t) => {
  const { p } = t, { added, removed } = washes(t);
  const tint = (hue, { line, word }) => (p.light ? mix(line, word, 0.5) : oklch(0.31, 0.045, hue));
  return [
    rule('Codex: accent', ['codex.accent'], { foreground: p.accent }),
    rule('Codex: added lines', ['markup.inserted', 'diff.inserted'], { foreground: p.add, background: tint(148, added) }),
    rule('Codex: removed lines', ['markup.deleted', 'diff.deleted'], { foreground: p.err, background: tint(25, removed) }),
  ];
};

const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const colour = (v) => (v.startsWith('#') ? v.toUpperCase() : v);

function plist({ name, p }, app, tokens) {
  const dict = (o, pad) => Object.entries(o).map(([k, v]) => `${pad}<key>${k}</key>\n${pad}<string>${escape(colour(v))}</string>\n`).join('');
  const entry = ({ name: label, scope, settings }) => `    <dict>
${label ? dict({ name: label, scope: scope.join(', ') }, '      ') : ''}      <key>settings</key>
      <dict>
${dict(settings, '        ')}      </dict>
    </dict>
`;
  const global = {
    settings: {
      background: p.bg,
      foreground: p.fg,
      caret: p.accent,
      selection: p.selCode ?? p.sel,
      lineHighlight: p.line ?? p.hi,
      gutterForeground: p.light ? mix(p.lineNo, p.box, 0.5) : terminal(p).faint, // bat draws its frame in it too
    },
  };
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<!-- ${name} for ${app}. ${PROJECT.url}, MIT. Generated by scripts/tmtheme.mjs, do not edit. -->
<plist version="1.0">
<dict>
  <key>name</key>
  <string>${name}</string>
  <key>author</key>
  <string>${PROJECT.author}</string>
  <key>settings</key>
  <array>
${[global, ...tokens].map(entry).join('')}  </array>
</dict>
</plist>
`;
}

export function build() {
  const tokens = (p) => [...sublimeTokens(p), ...vscodeTokens(p)]; // the first of two equal matches wins
  for (const t of THEMES) write(`extras/bat/${t.name}.tmTheme`, plist(t, 'bat', tokens(t.p)));
  for (const t of [DARK, ...THEMES.filter(({ p }) => p.light)]) write(`extras/codex/${t.id}.tmTheme`, plist(t, 'Codex', [...codexTokens(t), ...tokens(t.p)]));
}
